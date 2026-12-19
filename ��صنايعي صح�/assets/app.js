(() => {
  const S = window.SITE, $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
  let timer;
  const toast = m => { const t = $("#toast"); t.textContent = m; t.hidden = false; clearTimeout(timer); timer = setTimeout(() => t.hidden = true, 3500); };
  const wa = text => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(text)}`;

  // البيانات من config.js
  $$("[data-t]").forEach(e => e.textContent = S[e.dataset.t]);
  $$("[data-areas]").forEach(e => e.textContent = S.areas.join("، "));
  $("#areas").append(...S.areas.filter(a => !a.startsWith("[")).map(a => new Option(a)));
  document.title = `صنايعي صح | سباك وكهربائي وتشطيبات في ${S.area}`;
  $('meta[name="description"]')?.setAttribute("content", `صنايعي صح: سباك وكهربائي ونجار ودهانات وعزل وتكييف وتشطيبات في ${S.area}. احجز معاينتك على واتساب.`);
  $$("[data-img]").forEach(e => { const src = S[e.dataset.img]; if (src) { e.style.backgroundImage = `url("${src}")`; e.textContent = ""; e.setAttribute("role", "img"); e.setAttribute("aria-label", "فني صنايعي صح أثناء الشغل"); } });

  const link = (a, url) => { a.href = url; a.target = "_blank"; a.rel = "noopener"; };
  $$("[data-wa]").forEach(a => link(a, wa("السلام عليكم، عايز أحجز معاينة.")));
  $$("[data-call]").forEach(a => S.phone ? a.href = `tel:${S.phone}` : (a.href = "#", a.onclick = e => { e.preventDefault(); toast("رقم التليفون لسه متضافش"); }));
  $$("[data-social]").forEach(a => S.social[a.dataset.social] ? link(a, S.social[a.dataset.social]) : a.onclick = () => toast("الرابط لسه متضافش"));

  // العروض
  $("#offersList").append(...S.offers.map(o => {
    const d = document.createElement("article"); d.className = "offer";
    for (const [tag, cls, txt] of [["h3", "", o.name], ["p", "deal", o.deal], ["p", "", o.text], ["p", "terms", o.terms]]) {
      const el = document.createElement(tag); el.className = cls; el.textContent = txt; d.append(el);
    }
    const b = document.createElement("a"); b.className = "btn"; b.textContent = "احجز العرض"; b.href = "#book";
    b.onclick = () => pick(o.service); d.append(b); return d;
  }));

  function pick(name) {
    const s = $("#service");
    if (![...s.options].some(o => o.value === name)) s.add(new Option(name));
    s.value = name;
  }
  $$("[data-pick]").forEach(b => b.onclick = () => { pick(b.dataset.pick); $("#book").scrollIntoView(); });

  // القائمة
  const nav = $("#nav"), menu = $(".menu");
  const setMenu = open => { nav.classList.toggle("open", open); menu.setAttribute("aria-expanded", open); };
  menu.onclick = () => setMenu(!nav.classList.contains("open"));
  nav.onclick = e => { const a = e.target.closest("a"); if (!a) return; if (a.dataset.soon) { e.preventDefault(); toast(`صفحة «${a.dataset.soon}» هتتعمل بعد الموافقة على الرئيسية`); } setMenu(false); };

  // النموذج
  const form = $("#form"), date = $("#date");
  const now = new Date(); date.min = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const digits = v => v.replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
  const phone = v => digits(v).replace(/[\s\-()]/g, "").replace(/^(\+|00)?20(?=1)/, "0");
  const rules = {
    name: v => v.length >= 2 ? "" : "اكتب اسمك",
    mobile: v => /^01[0125]\d{8}$/.test(phone(v)) ? "" : "اكتب رقم موبايل مصري صحيح من 11 رقم",
    region: v => v ? "" : "اكتب منطقتك",
    service: v => v ? "" : "اختار الخدمة",
    details: v => v.length >= 5 ? "" : "اوصف المطلوب في كلمتين على الأقل",
    date: v => !v ? "اختار اليوم" : v < date.min ? "اختار يوم من النهارده أو بعده" : "",
    time: v => v ? "" : "اختار الوقت"
  };
  const check = el => { const msg = rules[el.id](el.value.trim()); el.setAttribute("aria-invalid", !!msg); el.parentElement.querySelector("em").textContent = msg; return !msg; };
  form.addEventListener("input", e => { $("#done").hidden = true; if (e.target.getAttribute("aria-invalid") === "true") check(e.target); });
  form.addEventListener("submit", e => {
    e.preventDefault();
    const bad = Object.keys(rules).map(id => $("#" + id)).filter(el => !check(el));
    if (bad.length) return bad[0].focus();
    const v = id => $("#" + id).value.trim();
    const msg = `السلام عليكم، عايز أحجز معاينة.\nالاسم: ${v("name")}\nالموبايل: ${phone(v("mobile"))}\nالمنطقة: ${v("region")}\nالخدمة: ${v("service")}\nالمطلوب: ${v("details")}\nالميعاد المناسب: ${v("date")} - ${v("time")}`;
    link($("#waLink"), wa(msg)); $("#preview").textContent = msg; $("#done").hidden = false;
    window.open(wa(msg), "_blank", "noopener");
  });
})();
