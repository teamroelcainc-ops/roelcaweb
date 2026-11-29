"""Builds the production site (public/) from the simulator page."""
import re, json, base64, os
SRC = 'simulador/index.html'
OUT = 'public'
os.makedirs(OUT + '/assets', exist_ok=True)
s = open(SRC).read()

def R(a, b, cnt=1):
    global s
    assert a in s, 'MISSING: ' + a[:90]
    s = s.replace(a, b, cnt)

def X(pat, new, flags=re.S):
    global s
    s, n = re.subn(pat, lambda m: new, s, flags=flags)
    assert n >= 1, 'NOMATCH: ' + pat[:60]

# ---------- 1. embedded images -> files ----------
def extract(prefix_regex, name):
    global s
    m = re.search(prefix_regex, s)
    assert m, name
    mime, data = m.group(1), m.group(2)
    ext = 'webp' if 'webp' in mime else 'png'
    open(f'{OUT}/assets/{name}.{ext}', 'wb').write(base64.b64decode(data))
    s = s.replace(m.group(0), f'assets/{name}.{ext}', 1)
extract(r'(?<=<img src=")data:(image/\w+);base64,([A-Za-z0-9+/=]+)', 'logo')
extract(r"(?<=normal:')data:(image/\w+);base64,([A-Za-z0-9+/=]+)", 'mascota-gorra')
extract(r"(?<=navidad:')data:(image/\w+);base64,([A-Za-z0-9+/=]+)", 'mascota-navidad')
# fix the extracted values: regex replaced only the data part, the surrounding quotes stay
R('<link rel="preconnect" href="https://fonts.googleapis.com">', '<meta name="description" content="Roelca: transporte y logística internacional entre Nuevo Laredo y Laredo, TX desde 2009. Cruces, fletes, movimientos, FTZ e IMMEX.">\n<link rel="icon" href="assets/logo.webp">\n<link rel="preconnect" href="https://fonts.googleapis.com">')
R('<title>Roelca simulador web</title>', '<title>Roelca · Transporte y Logística Internacional</title>')
s = s.replace("document.title=l==='en'?'Roelca web simulator':'Roelca simulador web'", "document.title=l==='en'?'Roelca · International Transportation and Logistics':'Roelca · Transporte y Logística Internacional'")

# ---------- 2. remove simulator-only pieces ----------
X(r'<div class="demo">.*?</div>\n', '')
X(r"\$\('#season'\)\.onchange=[^\n]*\n", '')
R('<span style="margin-left:auto;color:#6F7E9C">Clima y tipo de cambio de ejemplo</span><span class="lng"', '<span class="lng" style="margin-left:auto"')
# live data placeholders (filled by /api/datos, hidden until then)
R('Nuevo Laredo <b>24 °C</b> · Soleado</span>', 'Nuevo Laredo <b id="wxT"></b> <span id="wxD"></span></span>')
R('<span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F5A524" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12"', '<span id="wx" hidden><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F5A524" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12"')
R('Tipo de cambio DOF hoy: <b>$18.4200</b> MXN por dólar</span>', 'Tipo de cambio DOF hoy: <b id="fxV"></b> MXN por dólar</span>')
R('<span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F5A524" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20', '<span id="fx" hidden><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F5A524" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20')
R('<p class="wcx">Dato de ejemplo en el simulador</p>', '')
# sample-only facts (weather / bridge times) are replaced by live ones
s = s.replace(" ['Clima','mañana se espera un frente frío en Nuevo Laredo, con mínima de 4 °C. Si tienes carga sensible a la temperatura, avísanos para protegerla.',1],\n", '')
s = s.replace(" ['Clima','hay probabilidad de lluvia esta tarde en Laredo. Con lluvia las filas de cruce suelen avanzar más lento: programa con margen.',1],\n", '')
s = s.replace(" ['Puentes','ahora mismo la espera para carga en el Puente III es de unos 45 minutos y en Puente Colombia de unos 15.',1],\n", '')

# ---------- 3. clean screens: shorter copy, tabs for "Quiénes somos" ----------
R('<section id="inicio" class="dark"><div class="wrap hero">', '<section id="inicio" class="dark screen"><div class="wrap hero">')
R('<span class="eb">PORTAL ROELCA</span><h2 class="h2" style="color:#fff">Cotiza, regístrate y consulta tu embarque.</h2>', '<span class="eb">COTIZA</span><h2 class="h2" style="color:#fff">Arma tu cotización en un minuto.</h2>')
# careers: no sample openings, form behind a button
R('<p class="hint" style="color:var(--ink2)">Vacantes de ejemplo. En la página real se publican y se cierran desde RoelcApp.</p>\n', '<p class="hint" id="novac" style="color:var(--ink2);font-size:16px" hidden>Por ahora no hay vacantes publicadas. Envía tu currículum a nuestra bolsa general y te contactamos.</p>\n<button class="btn" id="openApply" style="margin-top:8px">Postularme</button>\n')
R('<div class="card" style="margin-top:22px;color:#fff;background:var(--n)" id="apply">', '<div class="card" style="margin-top:22px;color:#fff;background:var(--n)" id="apply" hidden>')
X(r"const VAC=\[.*?\];\n", "const VAC=[]; // Vacantes: ['Puesto','Descripción corta',['etiqueta','etiqueta'],1]  (las administra RH)\n")
R("$('#vac').innerHTML=", "$('#novac').hidden=VAC.length>0;$('#openApply').onclick=()=>{$('#apply').hidden=false;$('#openApply').hidden=true;$('#apply').scrollIntoView({behavior:'smooth',block:'start'})};\n$('#vac').innerHTML=")
R("$$('[data-vac]').forEach(b=>b.onclick=()=>{$('#jp').value=VAC[b.dataset.vac][0];", "$$('[data-vac]').forEach(b=>b.onclick=()=>{$('#apply').hidden=false;$('#openApply').hidden=true;$('#jp').value=VAC[b.dataset.vac][0];")

# CSS for screens, about tabs, reveal
R('.logo{', '''.screen{min-height:calc(100svh - 106px);display:flex;flex-direction:column;justify-content:center}.screen>.wrap{width:100%}
.abtp{display:none;max-width:760px;font-size:19px;line-height:1.65;color:var(--ink2)}.abtp.on{display:block;animation:fadein .5s ease}#abt .tab{color:var(--ink2)}#abt .tab.on{background:var(--n);color:#fff}
.rv{opacity:0;transform:translateY(18px);transition:opacity .7s ease,transform .7s ease}.rv.in{opacity:1;transform:none}
@media(prefers-reduced-motion:reduce){.rv{opacity:1;transform:none;transition:none}}
.logo{''', 1)

# ---------- 4. features not live yet (phase 2): portal, alta, references ----------
# "Iniciar sesión" del encabezado entra a RoelcApp (la parte privada). ?entrar=1 le dice a la app que la
# persona viene de la web: sin eso, la app regresa a la web a quien llega sin sesión.
APP_URL = 'https://app.roelca.com/?entrar=1'
FEAT = "const FEATURES={portal:false,alta:false}; // Fase 2: se activan al conectar RoelcApp\nconst API='/api';\nconst APP_URL='" + APP_URL + "';\n"
R("const $=s=>document.querySelector(s)", FEAT + "const $=s=>document.querySelector(s)")
hide_js = r"""
/* Producción: módulos de Fase 2 ocultos, datos en vivo, pantallas */
if(!FEATURES.portal){$$('[data-login]').forEach(e=>e.remove());$$('.hlogin').forEach(e0=>{const e=e0.cloneNode(true);e0.replaceWith(e);e.removeAttribute('data-tab');e.removeAttribute('data-mode');e.href=APP_URL})}
const waTo=(es,en)=>'https://wa.me/528671964690?text='+encodeURIComponent(tt(es,en));
const waLink=(el0,es,en)=>{const el=el0.cloneNode(true);el0.replaceWith(el);el.removeAttribute('data-tab');el.removeAttribute('data-mode');el.setAttribute('target','_blank');el.setAttribute('rel','noopener');el.href=waTo(es,en);el.addEventListener('click',()=>{el.href=waTo(es,en)})};
if(!FEATURES.portal){$$('.tab[data-t="mirror"]').forEach(e=>e.remove());$$('a[data-tab="mirror"]').forEach(a=>waLink(a,'Hola Roelca, quiero consultar mi embarque. Referencia: ','Hi Roelca, I would like to check my shipment. Reference: '));
 $$('[data-act]').forEach(b=>{const m={espejo:['Hola Roelca, quiero consultar mi embarque. Referencia: ','Hi Roelca, I would like to check my shipment. Reference: '],pod:['Hola Roelca, necesito el POD de la referencia: ','Hi Roelca, I need the POD for reference: '],fact:['Hola Roelca, necesito la factura de la referencia: ','Hi Roelca, I need the invoice for reference: ']}[b.dataset.act];b.onclick=()=>{const a=document.createElement('a');a.href=waTo(m[0],m[1]);a.target='_blank';a.rel='noopener';a.click()}})}
if(!FEATURES.alta){$$('.tab[data-t="reg"]').forEach(e=>e.remove());$$('a[data-tab="reg"]').forEach(a=>waLink(a,'Hola Roelca, quiero darme de alta como cliente / proveedor.','Hi Roelca, I would like to sign up as a customer / supplier.'))}
if(!FEATURES.portal&&!FEATURES.alta){const tb=$('#portal .tabs');if(tb)tb.remove()}
$$('#abt .tab').forEach(b=>b.onclick=()=>{$$('#abt .tab').forEach(x=>x.classList.toggle('on',x===b));$$('.abtp').forEach(p=>p.classList.toggle('on',p.dataset.p===b.dataset.a))});
{const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12}):null;$$('.band .wrap>*, .hero>*').forEach(el=>{if(io){el.classList.add('rv');io.observe(el)}})}
const openPriv=()=>{try{$('#priv').showModal()}catch(_){$('#priv').setAttribute('open','')}};
if(location.hash==='#privacidad'||location.hash==='#privacy')openPriv();
fetch(API+'/datos').then(r=>r.ok?r.json():null).then(d=>{if(!d)return;
 if(d.clima&&d.clima.temp!=null){$('#wxT').textContent=Math.round(d.clima.temp)+' °C';$('#wxD').textContent=d.clima.desc?'· '+tr(d.clima.desc):'';$('#wx').hidden=false;
  if(d.clima.alerta)FACTS.unshift(['Clima',d.clima.alerta.es,1,d.clima.alerta.en])}
 if(d.dof&&d.dof.valor){$('#fxV').textContent='$'+Number(d.dof.valor).toFixed(4);$('#fx').hidden=false}
 if(d.puentes&&d.puentes.length){const es=d.puentes.map(p=>`${p.nombre}: ${p.min} min`).join(', '),en=d.puentes.map(p=>`${tr(p.nombre)}: ${p.min} min`).join(', ');FACTS.unshift(['Puentes',`la espera actual para carga es de ${es}.`,1,`the current commercial wait is ${en}.`])}
}).catch(()=>{});
"""
R("paint();setLang(lang);", hide_js + "paint();setLang(lang);")
# FAQ: drop portal / alta answers while those features are off
R("$('#faq').innerHTML=FQ.map(", "const FQv=FQ.filter(f=>(FEATURES.portal||!/consulto mi embarque/.test(f[0]))&&(FEATURES.alta||!/me doy de alta/.test(f[0])));\n$('#faq').innerHTML=FQv.map(")
s = s.replace("<div class=\"${i?'':'open'}\">", '<div>')
# assistant answers for features that are not live
R("const answer=q=>", r"""if(!FEATURES.portal){const e=KB.find(k=>k[0][0]==='dónde va');if(e)e[1]=()=>tt('Para conocer el estatus de tu embarque, escríbenos por WhatsApp al +52 867 196 4690 con tu número de referencia.','To get your shipment status, message us on WhatsApp at +52 867 196 4690 with your reference number.')}
if(!FEATURES.alta){const e=KB.find(k=>k[0][0]==='alta');if(e)e[1]=()=>tt('Para darte de alta como cliente o proveedor, escríbenos por WhatsApp al +52 867 196 4690 y te enviamos los requisitos.','To sign up as a customer or supplier, message us on WhatsApp at +52 867 196 4690 and we will send you the requirements.')}
const answer=q=>""")
X(r"const answer=q=>\{window\._q=q;const t=q\.toLowerCase\(\);const h=KB\.find\(e=>e\[0\]\.some\(w=>t\.includes\(w\)\)\);return h\?\(typeof h\[1\]==='function'\?h\[1\]\(\):h\[1\]\):",
  "const answer=q=>{window._q=q;const t=q.toLowerCase();const h=KB.find(e=>e[0].some(w=>t.includes(w)));return h?(typeof h[1]==='function'?h[1]():h[1]):")
R("const sendVerif=d=>{};", "const sendVerif=d=>{fetch(API+'/constancia',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)}).catch(()=>{})};")
# buzón y valoraciones: correo a Gerencia; opiniones solo las aprobadas (/api/resenas)
post = lambda path: "d=>{fetch(API+'/%s',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)}).catch(()=>{})}" % path
R("const sendBuzon=d=>{};", "const sendBuzon=fd=>{fetch(API+'/buzon',{method:'POST',body:fd}).catch(()=>{})};")
R("const sendRate=d=>{};", "const sendRate=" + post('valoracion') + ";")
R("const SIM=true;", "const SIM=false;")
X(r"const RVS=\[ //[^\n]*\n.*?\];\n", "const RVS=[];\n")
R("drawRvs();\n", "drawRvs();\nfetch(API+'/resenas').then(r=>r.ok?r.json():[]).then(a=>{a.forEach(x=>RVS.push({n:x.n,c:x.c,a:x.firma,f:new Date(x.fecha+'T12:00').toLocaleDateString(lang==='en'?'en-US':'es-MX',{month:'long',year:'numeric'})}));drawRvs()}).catch(()=>{});\n")
X(r"const REFDB=\{.*?\};", "const REFDB={lab:[],com:[]}; // Fase 2: se consulta en RoelcApp")

# ---------- 5. real submissions ----------
# quote: POST to /api/cotizacion, confirmation without the simulated email preview
start = s.index("const folio='COT-'+Math.floor(1000+Math.random()*9000);const items=")
end = s.index("cart.length=0;renderCart();", start)
quote_send = r"""const items=cart.map(it=>({l:pick(it.leg),d:pick(it.det),es:it.leg.es,en:it.leg.en,det_es:it.det.es}));
const nm=$('#qn').value.trim(),co=$('#qe').value.trim(),em=$('#qm').value.trim(),wh=$('#qw').value.trim();
const btn=$('#qsend');btn.disabled=true;btn.textContent=tt('Enviando…','Sending…');
const done=(folio,ok)=>{const lines=items.map((it,i)=>`${i+1}. ${it.l}${it.d?'\n   '+it.d.replace(/\n/g,'\n   '):''}`).join('\n');
const msg=lang==='en'?`Hi Roelca, this is ${nm}${co?' from '+co:''}. I'd like quote ${folio}:\n${lines}\nEmail: ${em}`:`Hola Roelca, soy ${nm}${co?' de '+co:''}. Solicito la cotización ${folio}:\n${lines}\nCorreo: ${em}`;
const wa='https://wa.me/528671964690?text='+encodeURIComponent(msg);
$('#qr').innerHTML=`<div class="box"><div style="width:90px;height:100px;float:right;margin:-6px 0 0 10px">${mascot(season)}</div><b style="color:var(--ok);font-size:18px">${ok?tt(`Solicitud ${folio} enviada a ${esc(em)}`,`Request ${folio} sent to ${esc(em)}`):tt('No pudimos enviar tu solicitud por correo','We could not send your request by email')}</b><p class="hint">${ok?tt('Un ejecutivo de Roelca te enviará el precio. También puedes enviarla por WhatsApp.','A Roelca agent will send you the price. You can also send it via WhatsApp.'):tt('Envíanosla por WhatsApp y te respondemos enseguida.','Send it to us via WhatsApp and we will reply right away.')}</p><a class="btn" id="waGo" style="margin-top:12px;background:#25D366" href="${wa}" target="_blank" rel="noopener">${tt('Enviar por WhatsApp','Send via WhatsApp')}</a></div>`;
if(ok&&/Android|iPhone|iPad/i.test(navigator.userAgent)){try{window.open(wa,'_blank')}catch(_){}}
btn.disabled=false;cart.length=0;renderCart();$('#qf').reset();$('#qr').scrollIntoView({behavior:'smooth',block:'start'})};
fetch(API+'/cotizacion',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({lang,servicios:items.map(it=>({leyenda_es:it.es,leyenda_en:it.en,detalle:it.det_es})),contacto:{nombre:nm,empresa:co,correo:em,whatsapp:wh}})})
 .then(r=>r.ok?r.json():Promise.reject()).then(d=>done(d.folio||'',true)).catch(()=>done('',false));
return;
"""
s = s[:start] + quote_send + s[end:]
# job application: multipart POST to /api/empleo
start = s.index("$('#jf').onsubmit=")
end = s.index("};", s.index("$$('#jdocs .pill').forEach(p=>p.classList.remove('on'))", start)) + 2
job_send = r"""$('#jf').onsubmit=e=>{e.preventDefault();const fd=new FormData();fd.append('puesto',$('#jp').value);fd.append('nombre',$('#jn').value);fd.append('telefono',$('#jt').value);fd.append('correo',$('#jm').value);fd.append('ciudad',$('#jc').value);fd.append('mensaje',$('#jx').value);fd.append('documentos',$$('#jdocs .pill.on').map(p=>p.dataset.v).join(', '));fd.append('lang',lang);const cv=$('#jcv').files[0];if(cv){if(cv.size>8*1024*1024){toast(tt('El currículum debe pesar menos de 8 MB.','Your résumé must be under 8 MB.'));return}fd.append('cv',cv)}
const b=$('#jf button.btn');b.disabled=true;
fetch(API+'/empleo',{method:'POST',body:fd}).then(r=>r.ok?r.json():Promise.reject()).then(d=>{$('#jr').innerHTML=`<div class="box"><b style="color:var(--ok);font-size:18px">${tt(`Solicitud ${d.folio||''} recibida`,`Application ${d.folio||''} received`)}</b><p class="hint">${tt('Recursos Humanos revisa tu solicitud y te contacta.','Human Resources will review your application and contact you.')}</p></div>`;$('#jf').reset();$('#jp').value='Bolsa general';jToggle();$$('#jdocs .pill').forEach(p=>p.classList.remove('on'))}).catch(()=>{$('#jr').innerHTML=`<div class="box">${tt('No pudimos enviar tu solicitud. Intenta de nuevo o escríbenos por WhatsApp al +52 867 196 4690.','We could not send your application. Try again or message us on WhatsApp at +52 867 196 4690.')}</div>`}).finally(()=>{b.disabled=false})};"""
s = s[:start] + job_send + s[end:]



R("const pool=Math.random()<0.35?al:FACTS;", "const pool=Math.random()<0.35&&al.length?al:FACTS;")
# ---------- 6. extra English strings ----------
extra = {
 "Cruces, fletes y logística entre Nuevo Laredo y Laredo, TX desde 2009.": "Crossings, freight and logistics between Nuevo Laredo and Laredo, TX since 2009.",
 "Te acompañamos y te avisamos de cada avance, sin que tengas que preguntar.": "We stay with you and update you on every step, without you having to ask.",
 "Lineamientos CTPAT, sellos verificados y evidencia en cada etapa.": "CTPAT guidelines, verified seals and evidence at every step.",
 "Local, nacional o internacional: siempre encontramos la forma.": "Local, domestic or international: we always find a way.",
 "Te damos de alta como cliente o proveedor.": "We register you as a customer or supplier.",
 "COTIZA": "QUOTE", "Arma tu cotización en un minuto.": "Build your quote in a minute.",
 "Postularme": "Apply now",
 "Por ahora no hay vacantes publicadas. Envía tu currículum a nuestra bolsa general y te contactamos.": "There are no open positions right now. Send your résumé to our general pool and we'll contact you.",
 "Soleado": "Sunny", "Despejado": "Clear", "Nublado": "Cloudy", "Parcialmente nublado": "Partly cloudy", "Lluvia": "Rain", "Llovizna": "Drizzle", "Tormenta": "Thunderstorm", "Niebla": "Fog",
 "Puentes": "Bridges",
 "Cruces": "Crossings", "Otros servicios": "Other services", "Cotizar →": "Get a quote →",
 "Importación y exportación por la aduana 240 Laredo y la 800 Colombia.": "Import and export through customs offices 240 Laredo and 800 Colombia.",
 "Directos y consolidados, nacionales e internacionales.": "Direct and consolidated, domestic and international.",
 "Movimientos locales, FTZ, forwarding e IMMEX.": "Local moves, FTZ, forwarding and IMMEX.",
 "Cinco pasos, cero sorpresas.": "Five steps, zero surprises.", "Paso 5": "Step 5", "Rastrea": "Track",
 "Llena nuestro formulario en minutos.": "Fill out our form in minutes.",
 "Envía tus documentos de embarque (formato CCP, carta de instrucciones, etc.).": "Send your shipping documents (Carta Porte, letter of instructions, etc.).",
 "Ve el estatus de tu servicio en tiempo real.": "See your service status in real time.",
 "Tu embarque fue entregado. Descarga tu POD y factura.": "Your shipment was delivered. Download your POD and invoice.",
}
i = s.index("const RXC=")
s = s[:i] + "Object.assign(I18N," + json.dumps(extra, ensure_ascii=False) + ");\n" + s[i:]

open(OUT + '/index.html', 'w').write(s)
js = re.findall(r'<script>(.*?)</script>', s, re.S)[0]
pass
print('built', len(s))
