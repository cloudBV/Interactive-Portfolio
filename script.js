// 1. YOUR DETAILS: change these three lines
const NAME = "cloudBV";
const EMAIL = "yosefsetiawan2001@gmail.com";
const WHATSAPP = "6281290537162"; // country code first, no + or spaces

// 2. YOUR WORK: add a new line to show a new project
const carousels = [
  {id:"childcare", tag:"Childcare in NZ", slides:10, title:"Childcare in New Zealand", en:"A cost and eligibility guide with tables and sources", idn:"Panduan biaya dan syarat, lengkap dengan tabel dan sumber"},
  {id:"five-years", tag:"Money in NZ", slides:9, title:"Money in NZ: 5 years later", en:"A salary and lifestyle comparison told through two characters", idn:"Perbandingan gaji dan gaya hidup lewat dua karakter"},
  {id:"six-months", tag:"Money in NZ", slides:8, title:"Money in NZ: 6 months of saving", en:"Side-by-side storytelling about going home for Christmas", idn:"Cerita berdampingan soal pulang kampung saat Natal"},
  {id:"interview", tag:"Case file", slides:7, title:"The interview without an offer", en:"A personal job-search story with a case-file look", idn:"Cerita mencari kerja dengan gaya berkas lamaran"}
];
const videos = [
  {id:"laundry", title:"Opening a laundry from zero", en:"Step-by-step explainer", idn:"Penjelasan langkah demi langkah"},
  {id:"dryer", title:"Old dryer, like new", en:"Reconditioning process", idn:"Proses rekondisi"},
  {id:"tour", title:"Store tour", en:"Six zones, one by one", idn:"Enam zona, satu per satu"},
  {id:"secondhand", title:"Worried about buying second-hand?", en:"Answering buyer doubts", idn:"Menjawab keraguan pembeli"}
];

const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
let lang = "en", item, page = 0;

$$("[data-name]").forEach(e => e.textContent = NAME);
document.title = `${NAME} | Carousel and video design`;
$$("[data-wa]").forEach(a => Object.assign(a, {href:`https://wa.me/${WHATSAPP}`, target:"_blank", rel:"noopener"}));
$$("[data-mail]").forEach(a => a.href = `mailto:${EMAIL}`);
$$("[data-id]").forEach(e => e.dataset.en = e.textContent);

function card(p, isVideo) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = `work f-${isVideo ? "bk" : p.id}`;
  const src = isVideo ? `assets/posters/${p.id}.jpg` : `assets/slides/${p.id}/1.jpg`;
  const note = lang === "en" ? p.en : p.idn;
  const meta = isVideo ? note : `${note} (${p.slides} slides)`;
  b.innerHTML = `<i class="frame"><i class="tag">${isVideo ? "BK Teknik" : p.tag}</i><i class="thumb"><img src="${src}" alt="" loading="lazy"></i></i><b>${p.title}</b><span>${meta}</span>`;
  if (isVideo) addPreview(b, p);
  b.onclick = () => open(p, isVideo);
  return b;
}

// hover preview (mouse only), like a YouTube thumbnail
function addPreview(b, p) {
  const box = b.querySelector(".thumb");
  box.classList.add("play");
  let v;
  b.onpointerenter = e => {
    if (e.pointerType !== "mouse") return;
    v = document.createElement("video");
    Object.assign(v, {src:`assets/videos/${p.id}.mp4#t=1`, muted:true, loop:true, playsInline:true});
    v.onplaying = () => box.classList.add("playing");
    box.append(v);
    v.play().catch(() => {});
  };
  const stop = () => { v?.remove(); box.classList.remove("playing"); };
  b.onpointerleave = stop;
  b.addEventListener("click", stop);
}

function render() {
  $("#carousels").replaceChildren(...carousels.map(p => card(p, false)));
  $("#videos").replaceChildren(...videos.map(p => card(p, true)));
}

function open(p, isVideo) {
  item = p; page = 0;
  $("#vtitle").textContent = p.title;
  $("#pager").hidden = isVideo;
  $("#pager").style.display = isVideo ? "none" : "";
  if (isVideo) {
    const v = document.createElement("video");
    Object.assign(v, {src:`assets/videos/${p.id}.mp4`, poster:`assets/posters/${p.id}.jpg`, controls:true, playsInline:true, autoplay:true});
    $("#stage").replaceChildren(v);
  } else show(0);
  $("#viewer").showModal();
}

function show(step) {
  if (!item.slides) return;
  page = Math.min(Math.max(page + step, 0), item.slides - 1);
  const img = new Image();
  img.src = `assets/slides/${item.id}/${page + 1}.jpg`;
  img.alt = `${item.title}, slide ${page + 1}`;
  $("#stage").replaceChildren(img);
  $("#count").textContent = `${page + 1} / ${item.slides}`;
  $("#prev").disabled = page === 0;
  $("#next").disabled = page === item.slides - 1;
}

$("#prev").onclick = () => show(-1);
$("#next").onclick = () => show(1);
$("#close").onclick = () => $("#viewer").close();
$("#viewer").onclose = () => $("#stage").replaceChildren(); // stops video
$("#viewer").onclick = e => { if (e.target === e.currentTarget) e.currentTarget.close(); };
$("#viewer").onkeydown = e => {
  if (e.key === "ArrowLeft") show(-1);
  if (e.key === "ArrowRight") show(1);
};

// swipe on phones
let startX = 0;
$("#stage").ontouchstart = e => startX = e.touches[0].clientX;
$("#stage").ontouchend = e => {
  const d = e.changedTouches[0].clientX - startX;
  if (Math.abs(d) > 40) show(d < 0 ? 1 : -1);
};

$("#lang").onclick = () => {
  lang = lang === "en" ? "id" : "en";
  document.documentElement.lang = lang;
  $$("[data-id]").forEach(e => e.textContent = e.dataset[lang === "en" ? "en" : "id"]);
  $("#lang").textContent = lang === "en" ? "Bahasa Indonesia" : "English";
  render();
};

render();

// top showcase: builds itself from the two lists above, so new work appears automatically
const all = [];
for (let i = 0; i < Math.max(carousels.length, videos.length); i++) {
  if (carousels[i]) all.push([carousels[i], false]);
  if (videos[i]) all.push([videos[i], true]);
}
const cards = all.map(([p, isVideo]) => {
  const b = document.createElement("button");
  b.type = "button";
  const src = isVideo ? `assets/posters/${p.id}.jpg` : `assets/slides/${p.id}/1.jpg`;
  b.innerHTML = `<img src="${src}" alt="${p.title}">`;
  b.onclick = () => open(p, isVideo);
  $("#fan").append(b);
  return b;
});
let front = 1;
function turn(step) {
  const n = cards.length;
  front = (front + step + n) % n;
  cards.forEach((c, i) => {
    const d = (i - front + n) % n;
    c.className = d === 0 ? "mid" : d === 1 ? "next" : d === n - 1 ? "prev" : "away";
  });
}
$("#fprev").onclick = () => turn(-1);
$("#fnext").onclick = () => turn(1);
let fanX = 0;
$("#fan").ontouchstart = e => fanX = e.touches[0].clientX;
$("#fan").ontouchend = e => {
  const d = e.changedTouches[0].clientX - fanX;
  if (Math.abs(d) > 40) turn(d < 0 ? 1 : -1);
};
turn(0);
