const host = "https://gstatic.com";
const ver = "10.12.0";
const base = `https://${host}/firebasejs/${ver}/`;

const { initializeApp } = await import(base + "firebase-app.js");
const { getFirestore, collection, addDoc, getDocs, query, orderBy, onSnapshot } = await import(base + "firebase-firestore.js");

const app = initializeApp({
  apiKey: "AIzaSyCX-t4NhsYDUW3c5cdB-gkbHjuktCJmU",
  authDomain: "https://firebaseapp.com",
  projectId: "dating-app-dd0bf",
  storageBucket: "dating-app-dd0bf.firebasestorage.app",
  messagingSenderId: "699107481551",
  appId: "1:699107481551:web:fdf77dbd4a676ac07c64ba"
});
const db = getFirestore(app);

let profiles = [
  { name: "김서연, 26", job: "UX 디자이너 · 서울 성수동", bio: "주말에 예쁜 카페 찾아다니고 전시회 보는 걸 좋아해요!", tags: ["카페투어", "ENFP"], bg: "linear-gradient(160deg, #ff758c, #ff7eb3)" },
  { name: "박지훈, 28", job: "프로덕트 매니저 · 판교", bio: "퇴근 후 한강 러닝하고 와인바 가는 걸 즐깁니다.", tags: ["러닝", "INTJ"], bg: "linear-gradient(160deg, #4facfe, #00f2fe)" },
  { name: "최유진, 24", job: "플로리스트 · 서울 연남동", bio: "강아지 산책시키는 걸 좋아해요. 편하게 대화해요!", tags: ["반려견", "ISFP"], bg: "linear-gradient(160deg, #a18cd1, #fbc2eb)" }
];
let idx = 0, matchedUsers = [], uploadedImgData = "";
const myNick = localStorage.getItem("seollem_nick") || ("회원" + Math.floor(Math.random() * 900 + 100));

const card = document.getElementById("card");
const stLike = document.getElementById("st-like");
const stNope = document.getElementById("st-nope");

function render() {
  const p = profiles[(idx + profiles.length) % profiles.length];
  card.style.transition = "none";
  card.style.transform = "translate(0px, 0px) rotate(0deg)";
  stLike.style.opacity = 0; stNope.style.opacity = 0;
  card.style.backgroundImage = p.photo ? `url(${p.photo})` : (p.bg || "linear-gradient(160deg, #ff758c, #ff7eb3)");
  document.getElementById("p-name").innerText = p.name;
  document.getElementById("p-job").innerText = p.job || "직업 미입력";
  document.getElementById("p-bio").innerText = p.bio || "반갑습니다!";
  document.getElementById("p-tags").innerHTML = (p.tags || ["반가워요"]).map(t => `<span class="tag">#${t.trim()}</span>`).join("");
}

function swipeOut(dir) {
  card.style.transition = "transform 0.3s ease-out";
  card.style.transform = `translate(${dir * 450}px, 40px) rotate(${dir * 25}deg)`;
  if (dir === 1) {
    const target = profiles[(idx + profiles.length) % profiles.length];
    if (!matchedUsers.find(u => u.name === target.name)) {
      matchedUsers.push(target);
      document.getElementById("m-cnt").innerText = matchedUsers.length;
    }
  }
  setTimeout(() => { idx++; render(); }, 250);
}

let startX = 0, curX = 0, dragging = false;
const onStart = (x) => { dragging = true; startX = x; card.style.transition = "none"; };
const onMove = (x) => {
  if (!dragging) return;
  curX = x - startX;
  card.style.transform = `translate(${curX}px, 0px) rotate(${curX * 0.06}deg)`;
  stLike.style.opacity = curX > 20 ? Math.min(curX / 90, 1) : 0;
  stNope.style.opacity = curX < -20 ? Math.min(-curX / 90, 1) : 0;
};
const onEnd = () => {
  if (!dragging) return; dragging = false;
  if (curX > 85) swipeOut(1);
  else if (curX < -85) swipeOut(-1);
  else { card.style.transition = "transform 0.2s"; card.style.transform = "translate(0,0)"; stLike.style.opacity = 0; stNope.style.opacity = 0; }
  curX = 0;
};
card.addEventListener("mousedown", e => onStart(e.clientX));
window.addEventListener("mousemove", e => onMove(e.clientX));
window.addEventListener("mouseup", onEnd);
card.addEventListener("touchstart", e => onStart(e.touches[0].clientX), {passive: true});
card.addEventListener("touchmove", e => onMove(e.touches[0].clientX), {passive: true});
card.addEventListener("touchend", onEnd);

document.getElementById("btn-pass").onclick = () => { stNope.style.opacity = 1; swipeOut(-1); };
document.getElementById("btn-like").onclick = () => { stLike.style.opacity = 1; swipeOut(1); };
document.getElementById("btn-prev").onclick = () => { idx = (idx - 1 + profiles.length) % profiles.length; render(); };

document.getElementById("in-photo").onchange = (e) => {
  const file = e.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = 400; c.height = img.height * (400 / img.width);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      uploadedImgData = c.toDataURL("image/jpeg", 0.7);
      document.getElementById("photo-label").innerText = "✅ 사진 선택 완료";
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
};

const gModal = document.getElementById("guide-modal");
if (!localStorage.getItem("seollem_ok")) gModal.style.display = "flex";
document.getElementById("open-guide").onclick = () => gModal.style.display = "flex";
document.getElementById("close-guide").onclick = () => { localStorage.setItem("seollem_ok", "1"); gModal.style.display = "none"; };

const rModal = document.getElementById("reg-modal");
document.getElementById("open-reg").onclick = () => rModal.style.display = "flex";
document.getElementById("close-reg").onclick = () => rModal.style.display = "none";

getDocs(query(collection(db, "users"), orderBy("createdAt", "desc"))).then(snap => {
  snap.forEach(d => { if (d.data().name) { profiles.unshift(d.data()); idx = 0; render(); } });
}).catch(e => console.log(e));

document.getElementById("do-reg").onclick = async () => {
  const name = document.getElementById("in-name").value.trim();
  const job = document.getElementById("in-job").value.trim();
  const bio = document.getElementById("in-bio").value.trim();
  const tags = document.getElementById("in-tags").value.trim();
  const msg = document.getElementById("msg");
  if (!name) { msg.innerText = "이름과 나이는 필수입니다!"; return; }
  try {
    msg.innerText = "등록 중...";
    const p = { name, job, bio, photo: uploadedImgData || "", tags: tags ? tags.split(",") : ["신규회원"], bg: "linear-gradient(160deg, #ff758c, #ff7eb3)", createdAt: new Date() };
    await addDoc(collection(db, "users"), p);
    localStorage.setItem("seollem_nick", name);
    profiles.unshift(p); idx = 0; render();
    msg.innerText = ""; uploadedImgData = "";
    document.getElementById("photo-label").innerText = "📷 내 프로필 사진 선택하기 (클릭)";
    rModal.style.display = "none";
    alert("🎉 프로필 등록 완료!");
  } catch (err) { msg.innerText = "오류: " + err.message; }
};

const chatModal = document.getElementById("chat-modal");
const matchList = document.getElementById("match-list");
const chatRoom = document.getElementById("chat-room");
const chatTitle = document.getElementById("chat-title");
let currentRoomId = null, unsubChat = null;

document.getElementById("open-matches").onclick = () => { chatModal.style.display = "flex"; showMatchList(); };
document.getElementById("close-chat").onclick = () => { if (unsubChat) unsubChat(); chatModal.style.display = "none"; };
document.getElementById("back-list").onclick = showMatchList;

function showMatchList() {
  if (unsubChat) unsubChat();
  chatTitle.innerText = "💬 매칭된 인연 목록";
  chatRoom.style.display = "none"; document.getElementById("back-list").style.display = "none";
  matchList.style.display = "flex";
  matchList.innerHTML = matchedUsers.length === 0
    ? "<p style='text-align:center;color:#888;font-size:0.85rem;padding:20px 0;'>아직 하트(♥)를 보낸 상대가 없습니다.</p>"
    : matchedUsers.map((u, i) => `<div class="match-item" data-idx="${i}"><div><b>${u.name}</b><div style="font-size:0.75rem;color:#777;">${u.job || ""}</div></div><span style="color:#ff3366;font-weight:bold;font-size:0.82rem;">채팅하기 ></span></div>`).join("");
  document.querySelectorAll(".match-item").forEach(el => { el.onclick = () => openChatRoom(matchedUsers[el.dataset.idx]); });
}

function openChatRoom(targetUser) {
  currentRoomId = "room_" + targetUser.name.replace(/[^a-zA-Z0-9가-힣]/g, "");
  chatTitle.innerText = "💌 " + targetUser.name + "님과의 대화";
  matchList.style.display = "none"; chatRoom.style.display = "flex"; document.getElementById("back-list").style.display = "block";
  const msgBox = document.getElementById("chat-messages");
  unsubChat = onSnapshot(query(collection(db, "chats", currentRoomId, "messages"), orderBy("time", "asc")), snap => {
    msgBox.innerHTML = snap.empty
      ? `<div style="text-align:center;color:#999;font-size:0.8rem;margin-top:20px;">${targetUser.name}님과 매칭되었습니다!<br>먼저 인사를 건네보세요 👋</div>`
      : snap.docs.map(d => {
          const m = d.data();
          const isMe = m.sender === (localStorage.getItem("seollem_nick") || myNick);
          return `<div class="msg-bubble ${isMe ? "msg-me" : "msg-other"}">${m.text}</div>`;
        }).join("");
    msgBox.scrollTop = msgBox.scrollHeight;
  });
}

async function sendMessage() {
  const input = document.getElementById("chat-input");
  const text = input.value.trim(); if (!text || !currentRoomId) return;
  input.value = "";
  await addDoc(collection(db, "chats", currentRoomId, "messages"), { sender: localStorage.getItem("seollem_nick") || myNick, text, time: new Date() });
}
document.getElementById("send-chat").onclick = sendMessage;
document.getElementById("chat-input").onkeypress = (e) => { if (e.key === "Enter") sendMessage(); };

render();
