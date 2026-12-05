/* Portal UNCuyo: rutas locales y catálogo sin solicitudes de red. */
(()=>{
  'use strict';
  const catalogo=window.UNCUYO_CATALOGO;
  const pantalla=document.getElementById('pantalla');
  const ruta=document.getElementById('ruta');
  const contenido=document.getElementById('contenido');
  let ciclo=catalogo.cicloActual;
  const cicloLabel=v=>v.replace('-', '–');
  const cicloEstado=v=>v===catalogo.cicloActual?'Ciclo actual':v>catalogo.cicloActual?'En preparación':'Archivo';
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function enlace(partes=[],params={}){
    const q=new URLSearchParams(Object.entries({ciclo,...params}).filter(([,v])=>v!==undefined&&v!==null&&v!==''));
    return '#/'+partes.map(encodeURIComponent).join('/')+(q.size?'?'+q.toString():'');
  }
  function archivoSeguro(p){return typeof p==='string'&&/^documentos\/[a-zA-Z0-9_./-]+\.pdf$/.test(p)&&!p.split('/').some(x=>x==='..'||x==='.')&&!p.includes('//');}
  function pdfUrl(f){if(!archivoSeguro(f.ruta))throw Error('La ruta del documento no es válida.');return f.ruta+(f.paginaInicio?'#page='+Number(f.paginaInicio):'');}
  function miga(texto,url){return url?`<a href="${esc(url)}">${esc(texto)}</a>`:`<span aria-current="page">${esc(texto)}</span>`;}
  function ponerMigas(items){ruta.innerHTML=items.map(x=>miga(...x)).join('<span aria-hidden="true">/</span>');}
  function error(t){pantalla.innerHTML=`<div class="error"><h1>No encontramos esta página</h1><p>${esc(t)}</p><a href="#/">Volver al inicio</a></div>`;document.title='Página no encontrada · UNCuyo';}
  function materiales(m,s,c){return catalogo.materiales.filter(x=>x.ciclo===ciclo&&x.materia===m.id&&(!s||x.seccion===s)&&(!m.carreras?.length||x.carreras.includes(c)||x.carreras.includes('comun'))).sort((a,b)=>a.titulo.localeCompare(b.titulo,'es',{numeric:true,sensitivity:'base'}));}
  function nombreCarrera(m,c){return m.carreras?.find(x=>x.id===c)?.nombre||m.destinatarios;}
  function aviso(item){return item.aviso?`<div class="nota revision">${esc(item.aviso)}</div>`:'';}
  function cabeceraMateria(m,c){
    let h=`<header class="materia-encabezado"><img class="materia-imagen" src="${esc(m.imagen)}" alt="" width="1536" height="1024"><div class="ceja">${esc(m.facultad.toUpperCase())} · Material de cátedra</div><h1>${esc(m.nombre)}</h1><p class="bajada">${esc(m.destinatarios)}</p>`;
    if(m.carreras?.length)h+=`<nav class="carreras" aria-label="Carrera">${m.carreras.map(x=>`<a href="${enlace([m.facultad,m.id],{carrera:x.id})}"${x.id===c?' aria-current="true"':''}>${esc(x.nombre)}</a>`).join('')}</nav>`;
    return h+'</header>';
  }
  function grupos(m){return [...new Set(m.secciones.map(s=>catalogo.secciones.find(x=>x.id===s).grupo))];}
  function menuMateria(m,c,s){
    return `<nav class="menu-materia" aria-label="Secciones de ${esc(m.nombre)}"><a href="${enlace([m.facultad,m.id],{carrera:c})}"${!s?' aria-current="page"':''}>Vista general</a>${grupos(m).map(g=>`<div class="menu-grupo"><strong>${esc(g)}</strong>${m.secciones.map(id=>catalogo.secciones.find(x=>x.id===id)).filter(x=>x.grupo===g).map(x=>`<a href="${enlace([m.facultad,m.id,x.id],{carrera:c})}"${x.id===s?' aria-current="page"':''}>${esc(x.nombre)}</a>`).join('')}</div>`).join('')}</nav>`;
  }
  function portada(){
    ponerMigas([['UNCuyo']]);
    pantalla.innerHTML=`<div class="ceja">Universidad Nacional de Cuyo</div><h1>Material de cátedra</h1><p class="bajada">Programas, cronogramas y material de estudio, organizados por facultad.</p><div class="grilla">${catalogo.facultades.map(f=>`<a class="tarjeta" href="${enlace([f.id])}"><div class="tarjeta-encabezado"><span class="sigla">${esc(f.sigla)}</span>${f.logo?`<img class="facultad-logo" src="${esc(f.logo)}" alt="">`:''}</div><h2>${esc(f.nombre)}</h2><p>${catalogo.materias.filter(m=>m.facultad===f.id).map(m=>esc(m.nombre)).join(' · ')}</p><span class="accion-tarjeta"><span>Explorar materias</span><span aria-hidden="true">→</span></span></a>`).join('')}</div>`;
  }
  function facultad(f){
    ponerMigas([['UNCuyo',enlace()],[f.sigla]]);
    pantalla.innerHTML=`<div class="ceja">${esc(f.sigla)} · UNCuyo</div><h1>${esc(f.nombre)}</h1><p class="bajada">Materias · Ciclo ${cicloLabel(ciclo)}</p><div class="grilla">${catalogo.materias.filter(m=>m.facultad===f.id).map(m=>`<a class="tarjeta" href="${enlace([f.id,m.id])}"><img class="portada-materia" src="${esc(m.imagen)}" alt="" width="1536" height="1024"><span class="ceja">Materia</span><h2>${esc(m.nombre)}</h2><p>${esc(m.destinatarios)}</p><span class="accion-tarjeta"><span>Entrar a la materia</span><span aria-hidden="true">→</span></span></a>`).join('')}</div>`;
  }
  const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  function tarjetaMaterial(m,sId,c,item,showSec){
    const f=item.archivos[0];
    const secName=showSec?catalogo.secciones.find(x=>x.id===item.seccion)?.nombre:'';
    return `<article class="material"><div>${item.estado?`<span class="estado">${esc(item.estado)}</span>`:''}${secName?`<span class="etiqueta-sec">${esc(secName)}</span>`:''}<h3>${esc(item.titulo)}</h3><p>${esc(item.descripcion)}</p><span class="meta">${esc(item.destinatarios)}${item.fecha?' · '+esc(item.fecha):''} · ${f.paginas+' páginas'} · ${esc(f.tamano)}</span></div><div class="acciones-lista"><a class="boton" href="${enlace([m.facultad,m.id,sId,item.id],{carrera:c})}">Ver material</a><a class="boton secundario" href="${esc(f.ruta)}" download>Descargar</a></div></article>`;
  }
  function vistaGeneral(m,c){
    return grupos(m).map(g=>`<section><h2>${esc(g)}</h2><div class="secciones">${m.secciones.map(id=>catalogo.secciones.find(x=>x.id===id)).filter(x=>x.grupo===g).map(s=>{const n=materiales(m,s.id,c).length;return `<a class="seccion${n?'':' vacia'}" href="${enlace([m.facultad,m.id,s.id],{carrera:c})}"><strong>${esc(s.nombre)}</strong><small>${n?n+' '+(n===1?'material disponible':'materiales disponibles'):'Por incorporar'}</small></a>`;}).join('')}</div></section>`).join('');
  }
  function lista(m,s,c){
    const items=materiales(m,s.id,c);
    let h=`<h2>${esc(s.nombre)}</h2>`;
    if(!items.length)return h+`<div class="vacio"><h3>Material por incorporar</h3><p>${esc('Los documentos de '+s.nombre.toLowerCase()+' para '+nombreCarrera(m,c)+' se incorporarán aquí.')}</p></div>`;
    return h+`<div class="lista">${items.map(item=>tarjetaMaterial(m,s.id,c,item,false)).join('')}</div>`;
  }
  function ficha(m,s,c,item){
    if(item.archivos.length!==1)throw Error('El documento no tiene una edición de consulta definida.');
    const f=item.archivos[0];
    return `<a class="mini-ruta" href="${enlace([m.facultad,m.id,s.id],{carrera:c})}">Volver a ${esc(s.nombre)}</a><h2>${esc(item.titulo)}</h2><p class="bajada">${esc(item.descripcion)}</p><p class="meta">${esc(item.destinatarios)} · ${cicloLabel(ciclo)}${item.fecha?' · '+esc(item.fecha):''}</p><div class="variante actual"><div><strong>Documento de la cursada</strong><span class="meta">PDF · ${f.paginas} páginas · ${esc(f.tamano)}</span></div><div class="acciones"><a class="boton" href="${esc(pdfUrl(f))}" target="_blank" rel="noopener">Abrir PDF</a><a class="boton secundario" href="${esc(f.ruta)}" download>Descargar</a></div></div><section class="lector" aria-label="Visor del documento"><p class="ayuda-visor">Si el visor no aparece, usá «Abrir PDF» o «Descargar».</p><object class="visor-pdf" data="${esc(pdfUrl(f))}" type="application/pdf" aria-label="${esc(item.titulo)}"><p><a href="${esc(pdfUrl(f))}" target="_blank" rel="noopener">Abrir documento</a></p></object></section>`;
  }
  function render(){
    try{
      if(!catalogo||catalogo.version!==2)throw Error('No se pudo leer el catálogo. Volvé a extraer el paquete completo.');
      const raw=location.hash.slice(1)||'/';
      if(raw==='contenido'){contenido.focus();return;}
      const [path,query='']=raw.split('?');
      const parts=path.split('/').filter(Boolean).map(decodeURIComponent),params=new URLSearchParams(query);
      ciclo=params.get('ciclo')||catalogo.cicloActual;
      if(!catalogo.ciclos.includes(ciclo)){error('El ciclo indicado no está disponible.');return;}
      document.getElementById('ciclos').innerHTML=`<div class="ciclo-barra"><label for="ciclo-selector">Ciclo lectivo <select id="ciclo-selector">${catalogo.ciclos.map(y=>`<option value="${esc(y)}"${y===ciclo?' selected':''}>${cicloLabel(y)} · ${cicloEstado(y)}</option>`).join('')}</select></label><a href="${enlace(['archivo'])}" class="archivo-enlace">Archivo de cursadas ↗</a></div>${ciclo>catalogo.cicloActual?'<div class="nota">Próximo ciclo · En preparación. Los nuevos materiales se incorporarán a medida que estén disponibles.</div>':ciclo<catalogo.cicloActual?'<div class="nota">Estás consultando una cursada anterior. El material corresponde al ciclo seleccionado.</div>':''}`;
      document.getElementById('ciclo-selector').addEventListener('change',e=>{const q=new URLSearchParams(query);q.set('ciclo',e.target.value);const target=parts.length>3?parts.slice(0,3):parts;location.hash=enlace(target,Object.fromEntries(q));});
      document.title='UNCuyo · '+cicloLabel(ciclo);document.querySelector('.marca').href=enlace();
      if(parts[0]==='archivo'){
        if(parts.length!==1){error('La ruta indicada no está disponible.');return;}
        const anteriores=catalogo.ciclos.filter(y=>y<catalogo.cicloActual);
        ponerMigas([['UNCuyo',enlace()],['Archivo de cursadas']]);
        pantalla.innerHTML='<div class="ceja">Memoria de la cátedra</div><h1>Archivo de cursadas</h1><p class="bajada">Material publicado de ciclos anteriores, organizado por facultad, materia y tipo de documento.</p>'+(anteriores.length?'<div class="grilla">'+anteriores.map(y=>`<a class="tarjeta" href="${enlace([],{ciclo:y})}"><h2>${cicloLabel(y)}</h2><p>Consultar esta cursada</p></a>`).join('')+'</div>':'<div class="vacio"><h2>El archivo se está organizando</h2><p>Todavía no hay cursadas anteriores incorporadas. Podés consultar el ciclo actual o explorar el próximo.</p></div>');return;
      }
      if(!parts.length){portada();return;}
      const f=catalogo.facultades.find(x=>x.id===parts[0]);
      if(!f){ponerMigas([['UNCuyo',enlace()]]);error('La facultad indicada no figura en el catálogo.');return;}
      if(parts.length===1){facultad(f);document.title=f.sigla+' · UNCuyo';return;}
      const m=catalogo.materias.find(x=>x.id===parts[1]&&x.facultad===f.id);
      if(!m){error('La materia indicada no figura en esta facultad.');return;}
      const c=m.carreras?.some(x=>x.id===params.get('carrera'))?params.get('carrera'):m.carreras?.[0]?.id;
      const s=parts[2]?catalogo.secciones.find(x=>x.id===parts[2]&&m.secciones.includes(x.id)):null;
      if((parts[2]&&!s)||parts.length>4){error('La sección indicada no está disponible en esta materia.');return;}
      const migas=[['UNCuyo',enlace()],[f.sigla,enlace([f.id])],[m.nombre,s?enlace([f.id,m.id],{carrera:c}):null]];
      if(s)migas.push([s.nombre,parts[3]?enlace([f.id,m.id,s.id],{carrera:c}):null]);
      ponerMigas(migas);
      let body;
      if(parts[3]){
        const item=materiales(m,s.id,c).find(x=>x.id===parts[3]);
        if(!item){error('Este material no está disponible para la carrera seleccionada.');return;}
        body=ficha(m,s,c,item);document.title=item.titulo+' · '+m.nombre;
      }else {body=s?lista(m,s,c):vistaGeneral(m,c);document.title=(s?s.nombre+' · ':'')+m.nombre+' · UNCuyo';}
      const buscador=!parts[3]?`<div class="buscador-materia"><label class="sr-only" for="buscar-materia">Buscar en ${esc(m.nombre)}</label><input id="buscar-materia" type="search" placeholder="Buscar TP, clase, tema en ${esc(m.nombre)}…" autocomplete="off"></div>`:'';
      pantalla.innerHTML=cabeceraMateria(m,c)+`<div class="materia-layout">${menuMateria(m,c,s?.id)}<section class="materiales" aria-label="${esc(s?.nombre||'Materiales de la materia')}">${buscador}<div id="vista-materia">${body}</div></section></div>`;
      const inputBuscar=document.getElementById('buscar-materia');
      if(inputBuscar){
        const contVista=document.getElementById('vista-materia');
        const todos=materiales(m,null,c);
        inputBuscar.addEventListener('input',()=>{
          const q=norm(inputBuscar.value.trim());
          if(!q){contVista.innerHTML=body;return;}
          const hits=todos.filter(it=>norm(it.titulo+' '+it.descripcion+' '+it.seccion+' '+(catalogo.secciones.find(x=>x.id===it.seccion)?.nombre||'')).includes(q));
          contVista.innerHTML=hits.length?`<p class="meta" style="margin-bottom:14px">${hits.length} ${hits.length===1?'resultado':'resultados'} en ${esc(m.nombre)} (${cicloLabel(ciclo)})</p><div class="lista">${hits.map(it=>tarjetaMaterial(m,it.seccion,c,it,true)).join('')}</div>`:`<div class="vacio"><h3>Sin resultados</h3><p>No encontramos materiales que coincidan con «${esc(inputBuscar.value.trim())}» en este ciclo.</p></div>`;
        });
      }
      // Cambiar de carrera conserva la sección, pero vuelve al listado si había una ficha.
      pantalla.querySelectorAll('.carreras a').forEach(a=>{const t=new URLSearchParams(a.hash.split('?')[1]);a.href=enlace([m.facultad,m.id,...(s?[s.id]:[])],{carrera:t.get('carrera')});});
    }catch(e){error(e.message);}
  }
  window.addEventListener('hashchange',()=>{render();contenido.focus({preventScroll:true});window.scrollTo(0,0);});
  render();
})();
