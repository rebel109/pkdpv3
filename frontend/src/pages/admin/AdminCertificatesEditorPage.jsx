import React,{useEffect,useMemo,useState}from'react';
import { certificatesAPI, buildFileUrl } from '../../services/api';

const TYPES=[{value:'PESERTA',label:'Peserta'},{value:'NARASUMBER',label:'Narasumber'}];
const FONT_OPTIONS=['Arial','Helvetica','Times New Roman','Georgia','Verdana','Tahoma','Courier New'];
const TEXT_KEY_OPTIONS=[
  {value:'full_name',label:'Nama Peserta / Narasumber'},
  {value:'full_name_with_title',label:'Nama Dengan Gelar'},
  {value:'nidn',label:'NIDN'},
  {value:'birthplace',label:'Tempat Lahir'},
  {value:'city',label:'Kabupaten / Kota'},
  {value:'institution',label:'Instansi'},
  {value:'unit_kerja',label:'Unit Kerja'},
  {value:'certificate_no',label:'Nomor Sertifikat'},
  {value:'issued_date',label:'Tanggal Terbit'},
  {value:'sample_date_text',label:'Tanggal Contoh'},
  {value:'signer1_name',label:'Nama Penandatangan 1'},
  {value:'signer1_title',label:'Jabatan Penandatangan 1'},
  {value:'signer1_nip',label:'NIP Penandatangan 1'},
  {value:'signer2_name',label:'Nama Penandatangan 2'},
  {value:'signer2_title',label:'Jabatan Penandatangan 2'},
  {value:'signer2_nip',label:'NIP Penandatangan 2'},
  {value:'certificate_type',label:'Tipe Sertifikat'},
  {value:'custom',label:'Teks Bebas'}
];

const CANVAS_PRESET={width:1920,height:1358};
const LEGACY_CANVAS={width:1123,height:794};
const emptySelection={page:'page1',id:null};
const px=n=>`${Number(n||0)}px`;
const scaleValue=(value,scale,fallback)=>value==null?fallback:Math.round(Number(value||0)*scale);
const scaleLayoutToCanvas=(layout,fromSize,toSize)=>{
  const source=layout||{};
  const scaleX=Number(toSize?.width||CANVAS_PRESET.width)/Math.max(1,Number(fromSize?.width||LEGACY_CANVAS.width));
  const scaleY=Number(toSize?.height||CANVAS_PRESET.height)/Math.max(1,Number(fromSize?.height||LEGACY_CANVAS.height));
  const mapElement=e=>({
    ...e,
    x:scaleValue(e.x,scaleX,0),
    y:scaleValue(e.y,scaleY,0),
    width:e.width==null?e.width:scaleValue(e.width,scaleX,e.width),
    height:e.height==null?e.height:scaleValue(e.height,scaleY,e.height),
    maxWidth:e.maxWidth==null?e.maxWidth:scaleValue(e.maxWidth,scaleX,e.maxWidth),
    fontSize:e.fontSize==null?e.fontSize:scaleValue(e.fontSize,scaleY,e.fontSize),
    titleGap:e.titleGap==null?e.titleGap:scaleValue(e.titleGap,scaleY,e.titleGap),
    spaceGap:e.spaceGap==null?e.spaceGap:scaleValue(e.spaceGap,scaleY,e.spaceGap),
    spaceHeight:e.spaceHeight==null?e.spaceHeight:scaleValue(e.spaceHeight,scaleY,e.spaceHeight),
    nameGap:e.nameGap==null?e.nameGap:scaleValue(e.nameGap,scaleY,e.nameGap),
    nipGap:e.nipGap==null?e.nipGap:scaleValue(e.nipGap,scaleY,e.nipGap)
  });
  return {
    page1:{...source.page1,width:toSize.width,height:toSize.height,elements:(source.page1?.elements||[]).map(mapElement)},
    page2:{...source.page2,width:toSize.width,height:toSize.height,elements:(source.page2?.elements||[]).map(mapElement)}
  };
};

const createTtdGroupElement=(key,stamp=Date.now())=>key==='signer1'
  ? {id:`${key}_group_${stamp}`,kind:'ttd_group',key,x:1120,y:580,width:360,height:290,fontSize:22,fontFamily:'Arial',titleGap:38,spaceGap:84,spaceHeight:120,nameGap:214,nipGap:248}
  : {id:`${key}_group_${stamp}`,kind:'ttd_group',key,x:1180,y:610,width:320,height:230,fontSize:22,fontFamily:'Arial',titleGap:0,spaceGap:46,spaceHeight:110,nameGap:166,nipGap:200};

const defaultLayout=()=>scaleLayoutToCanvas({
  page1:{
    width:LEGACY_CANVAS.width,height:LEGACY_CANVAS.height,
    elements:[
      {id:'t1',kind:'text',key:'full_name',x:260,y:248,fontSize:48,fontWeight:700,color:'#1f2937',align:'center',maxWidth:600,fontFamily:'Arial'},
      {id:'q1',kind:'qr',x:78,y:612,width:200,height:200},
      {id:'g1',kind:'ttd_group',key:'signer1',x:700,y:545,width:320,height:245,fontSize:12,fontFamily:'Arial',titleGap:20,spaceGap:44,spaceHeight:90,nameGap:146,nipGap:170}
    ]
  },
  page2:{
    width:LEGACY_CANVAS.width,height:LEGACY_CANVAS.height,
    elements:[
      {id:'t2',kind:'text',key:'institution',x:248,y:226,fontSize:34,fontWeight:600,color:'#1f2937',align:'center',maxWidth:640,fontFamily:'Arial'},
      {id:'g2',kind:'ttd_group',key:'signer2',x:720,y:565,width:285,height:165,fontSize:12,fontFamily:'Arial',titleGap:0,spaceGap:26,spaceHeight:70,nameGap:104,nipGap:128}
    ]
  }
},LEGACY_CANVAS,CANVAS_PRESET);

const ensureCanvasLayout=layout=>{
  const source=layout||defaultLayout();
  const sourceWidth=Number(source.page1?.width||CANVAS_PRESET.width);
  const sourceHeight=Number(source.page1?.height||CANVAS_PRESET.height);
  if(sourceWidth===CANVAS_PRESET.width&&sourceHeight===CANVAS_PRESET.height){
    return {
      page1:{...source.page1,width:CANVAS_PRESET.width,height:CANVAS_PRESET.height,elements:[...(source.page1?.elements||[])]},
      page2:{...source.page2,width:CANVAS_PRESET.width,height:CANVAS_PRESET.height,elements:[...(source.page2?.elements||[])]}
    };
  }
  return scaleLayoutToCanvas(source,{width:sourceWidth,height:sourceHeight},CANVAS_PRESET);
};

const upgradeLegacyTemplateGroups=layout=>({
  ...layout,
  page1:{
    ...layout.page1,
    elements:(layout.page1?.elements||[]).flatMap(e=>e.kind==='signer'&&e.key==='signer1'?[createTtdGroupElement('signer1')]:[e])
  },
  page2:{
    ...layout.page2,
    elements:(layout.page2?.elements||[]).flatMap(e=>e.kind==='signer'&&e.key==='signer2'?[createTtdGroupElement('signer2')]:[e])
  }
});

const normalizeEditLayout=layout=>ensureCanvasLayout(upgradeLegacyTemplateGroups(layout||defaultLayout()));
const normalizeLayoutForSave=layout=>ensureCanvasLayout(layout);

const escapeHtml=v=>String(v??'')
  .replace(/&/g,'&amp;')
  .replace(/</g,'&lt;')
  .replace(/>/g,'&gt;')
  .replace(/"/g,'&quot;')
  .replace(/'/g,'&#39;');

const formatInlineBoldHtml=text=>{
  const raw=String(text??'');
  const matches=raw.match(/\*\*/g);
  if(!matches||matches.length%2!==0) return escapeHtml(raw);
  return escapeHtml(raw).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>');
};

const textSampleByKey=el=>{
  if(el.key==='custom') return el.customText||'Teks Baru';
  if(el.key==='full_name') return 'NAMA PESERTA';
  if(el.key==='full_name_with_title') return 'Dr. Nama Peserta, M.Pd.';
  if(el.key==='nidn') return '0123456789';
  if(el.key==='birthplace') return 'Bandung';
  if(el.key==='city') return 'Kota Bandung';
  if(el.key==='institution') return 'UNIT KERJA / INSTANSI';
  if(el.key==='unit_kerja') return 'PROGRAM STUDI';
  if(el.key==='certificate_no') return 'B-414/Un.09/PKDP.2026/05/2026';
  if(el.key==='issued_date') return '16 Mei 2026';
  if(el.key==='sample_date_text') return 'Palembang, 19 Mei 2026';
  if(el.key==='signer1_name') return 'Nama Penandatangan 1';
  if(el.key==='signer1_title') return 'Rektor';
  if(el.key==='signer1_nip') return 'NIP. 196001011990031001';
  if(el.key==='signer2_name') return 'Nama Penandatangan 2';
  if(el.key==='signer2_title') return 'Jabatan Penandatangan 2';
  if(el.key==='signer2_nip') return 'NIP. 197002021995021002';
  if(el.key==='certificate_type') return 'PESERTA';
  return 'Teks';
};

const defaultSignerMeta=()=>({
  signer1_name:'',
  signer1_title:'',
  signer1_nip:'',
  signer1_cap_file:'',
  signer2_nip:'',
  signer2_name:'',
  signer2_title:'',
  signer2_cap_file:'',
  sample_date_text:'Palembang, 19 Mei 2026',
  certificate_no_start:'1'
});

const resolvePreviewText=({el,meta})=>{
  if(el.key==='sample_date_text') return meta?.sample_date_text||'Palembang, 19 Mei 2026';
  if(el.key==='signer1_name') return meta?.signer1_name||'Nama Penandatangan 1';
  if(el.key==='signer1_title') return meta?.signer1_title||'Rektor';
  if(el.key==='signer1_nip') return meta?.signer1_nip||'NIP. 196001011990031001';
  if(el.key==='signer2_name') return meta?.signer2_name||'Nama Penandatangan 2';
  if(el.key==='signer2_title') return meta?.signer2_title||'Jabatan Penandatangan 2';
  if(el.key==='signer2_nip') return meta?.signer2_nip||'NIP. 197002021995021002';
  return textSampleByKey(el);
};

const getDisplayElement=e=>e?.kind==='signer'?{...e,kind:'ttd_group'}:e;

export default function AdminCertificatesEditorPage(){
  const[templates,setTemplates]=useState([]);
  const[msg,setMsg]=useState('');
  const[saving,setSaving]=useState(false);
  const[loading,setLoading]=useState(true);
  const[type,setType]=useState('PESERTA');
  const[name,setName]=useState('');
  const[page1File,setPage1File]=useState(null);
  const[page2File,setPage2File]=useState(null);
  const[layout,setLayout]=useState(normalizeEditLayout(defaultLayout()));
  const[signer1File,setSigner1File]=useState(null);
  const[signer1CapFile,setSigner1CapFile]=useState(null);
  const[signer2File,setSigner2File]=useState(null);
  const[signer2CapFile,setSigner2CapFile]=useState(null);
  const[signerMeta,setSignerMeta]=useState(defaultSignerMeta());
  const[selected,setSelected]=useState(emptySelection);
  const[activePreviewTab,setActivePreviewTab]=useState('page1');
  const[drag,setDrag]=useState(null);
  const[resize,setResize]=useState(null);
  const[zoom,setZoom]=useState(45);

  const adjustZoom=delta=>setZoom(prev=>Math.max(25,Math.min(100,prev+delta)));

  const activeTemplate=useMemo(()=>templates.find(t=>t.type===type&&t.is_active),[templates,type]);
  const selectedEl=useMemo(()=>{
    if(!selected.id) return null;
    return (layout[selected.page]?.elements||[]).find(e=>e.id===selected.id)||null;
  },[layout,selected]);
  const selectedDisplayEl=getDisplayElement(selectedEl);

  const fileUrl=f=>buildFileUrl(f);

  const load=()=>Promise.all([
    certificatesAPI.adminTemplates(),
    certificatesAPI.adminSettings()
  ]).then(([t,s])=>{
    setTemplates(t.data||[]);
    setSignerMeta({
      signer1_name:s.data?.signer1_name||'',
      signer1_title:s.data?.signer1_title||'',
      signer1_nip:s.data?.signer1_nip||'',
      signer1_cap_file:s.data?.signer1_cap_file||'',
      signer2_nip:s.data?.signer2_nip||'',
      signer2_name:s.data?.signer2_name||'',
      signer2_title:s.data?.signer2_title||'',
      signer2_cap_file:s.data?.signer2_cap_file||'',
      sample_date_text:s.data?.sample_date_text||'Palembang, 19 Mei 2026',
      certificate_no_start:String(s.data?.certificate_no_start||1)
    });
  }).finally(()=>setLoading(false));

  useEffect(()=>{load();},[]);

  useEffect(()=>{
    if(activeTemplate){
      setName(activeTemplate.name||'');
      setLayout(normalizeEditLayout(activeTemplate.layout_json||defaultLayout()));
    }else{
      setName('');
      setLayout(normalizeEditLayout(defaultLayout()));
    }
    setSelected(emptySelection);
    setActivePreviewTab('page1');
  },[activeTemplate?.id,type]);

  useEffect(()=>{
    const move=e=>{
      if(drag){
        const dx=Math.round((e.clientX-drag.startX)/drag.scale);
        const dy=Math.round((e.clientY-drag.startY)/drag.scale);
        setLayout(prev=>({
          ...prev,
          [drag.page]:{
            ...prev[drag.page],
            elements:(prev[drag.page]?.elements||[]).map(el=>el.id===drag.id?{...el,x:Math.max(0,Number(el.x||0)+dx),y:Math.max(0,Number(el.y||0)+dy)}:el)
          }
        }));
        setDrag({...drag,startX:e.clientX,startY:e.clientY});
        return;
      }
      if(resize){
        const dx=(e.clientX-resize.startX)/resize.scale;
        const nextWidth=Math.max(80,Math.round(resize.origWidth+dx));
        setLayout(prev=>({
          ...prev,
          [resize.page]:{
            ...prev[resize.page],
            elements:(prev[resize.page]?.elements||[]).map(el=>{
              if(el.id!==resize.id) return el;
              if(el.kind==='text') return {...el,width:nextWidth,maxWidth:nextWidth};
              return {...el,width:nextWidth};
            })
          }
        }));
      }
    };
    const up=()=>{setDrag(null);setResize(null);};
    window.addEventListener('mousemove',move);
    window.addEventListener('mouseup',up);
    return()=>{
      window.removeEventListener('mousemove',move);
      window.removeEventListener('mouseup',up);
    };
  },[drag,resize]);

  const addElement=(page,element)=>setLayout(prev=>({
    ...prev,
    [page]:{...prev[page],elements:[...(prev[page]?.elements||[]),element]}
  }));

  const updateSelectedElement=patch=>{
    if(!selected.id) return;
    setLayout(prev=>({
      ...prev,
      [selected.page]:{
        ...prev[selected.page],
        elements:(prev[selected.page]?.elements||[]).map(el=>el.id===selected.id?{...el,...patch}:el)
      }
    }));
  };

  const removeSelectedElement=()=>{
    if(!selected.id) return;
    setLayout(prev=>({
      ...prev,
      [selected.page]:{
        ...prev[selected.page],
        elements:(prev[selected.page]?.elements||[]).filter(el=>el.id!==selected.id)
      }
    }));
    setSelected(emptySelection);
  };

  const alignSelectedElement=position=>{
    if(!selected.id) return;
    const current=getDisplayElement(selectedEl);
    if(!current) return;
    const textValue=current.kind==='text'?resolvePreviewText({el:current,meta:signerMeta}):'';
    const lineCount=Math.max(1,String(textValue||'').split('\n').length);
    const elementWidth=Number(current.width||current.maxWidth||0);
    const estimatedTextHeight=Math.max(Math.round(Number(current.fontSize||24)*1.3*lineCount),40);
    const estimatedGroupHeight=current.kind==='ttd_group'
      ? Math.max(Number(current.height||0),Number(current.nipGap||0)+Math.round(Number(current.fontSize||22)*1.5))
      : 0;
    const elementHeight=Number(current.height||(current.kind==='text'?estimatedTextHeight:estimatedGroupHeight));
    const nextPatch={};

    if(position==='top') nextPatch.y=0;
    if(position==='left') nextPatch.x=0;
    if(position==='center-x') nextPatch.x=Math.max(0,Math.round((CANVAS_PRESET.width-elementWidth)/2));
    if(position==='center-y') nextPatch.y=Math.max(0,Math.round((CANVAS_PRESET.height-elementHeight)/2));
    if(position==='bottom') nextPatch.y=Math.max(0,Math.round(CANVAS_PRESET.height-elementHeight));
    if(position==='right') nextPatch.x=Math.max(0,Math.round(CANVAS_PRESET.width-elementWidth));

    updateSelectedElement(nextPatch);
  };

  const reorderSelectedElement=direction=>{
    if(!selected.id) return;
    setLayout(prev=>{
      const elements=[...(prev[selected.page]?.elements||[])];
      const index=elements.findIndex(el=>el.id===selected.id);
      if(index<0) return prev;
      const nextIndex=direction==='up'?Math.min(elements.length-1,index+1):Math.max(0,index-1);
      if(index===nextIndex) return prev;
      const [item]=elements.splice(index,1);
      elements.splice(nextIndex,0,item);
      return {...prev,[selected.page]:{...prev[selected.page],elements}};
    });
  };

  const addTextElement=page=>{
    const id=`txt_${Date.now()}`;
    addElement(page,{id,kind:'text',key:'custom',customText:'Teks Baru',x:120,y:120,fontSize:24,fontFamily:'Arial',fontWeight:400,color:'#1f2937',align:'left',maxWidth:320});
    setSelected({page,id});
    setActivePreviewTab(page);
  };

  const addQrElement=page=>{
    const id=`qr_${Date.now()}`;
    addElement(page,{id,kind:'qr',x:80,y:80,width:200,height:200});
    setSelected({page,id});
    setActivePreviewTab(page);
  };

  const addParticipantPhotoElement=page=>{
    const id=`participant_photo_${Date.now()}`;
    addElement(page,{id,kind:'participant_photo',x:120,y:120,width:180,height:240});
    setSelected({page,id});
    setActivePreviewTab(page);
  };

  const addSignerTemplateElements=key=>{
    const page=key==='signer1'?'page1':'page2';
    const group=createTtdGroupElement(key,Date.now());
    addElement(page,group);
    setSelected({page,id:group.id});
    setActivePreviewTab(page);
  };

  const addSignerVisualElement=(kind,key)=>{
    const page=key==='signer1'?'page1':'page2';
    const id=`${kind}_${Date.now()}`;
    const element=kind==='cap_image'
      ? {id,kind,key,x:key==='signer1'?1130:1190,y:key==='signer1'?675:660,width:key==='signer1'?100:86,height:key==='signer1'?100:86}
      : {id,kind,key,x:key==='signer1'?1215:1260,y:key==='signer1'?655:648,width:key==='signer1'?250:220,height:key==='signer1'?130:118};
    addElement(page,element);
    setSelected({page,id});
    setActivePreviewTab(page);
  };

  const onMouseDown=(e,page,id)=>{
    const scale=zoom/100;
    setSelected({page,id});
    setDrag({page,id,startX:e.clientX,startY:e.clientY,scale});
  };

  const onResizeStart=(e,page,id)=>{
    e.preventDefault();
    e.stopPropagation();
    const scale=zoom/100;
    const el=(layout[page]?.elements||[]).find(x=>x.id===id);
    if(!el) return;
    setSelected({page,id});
    setResize({page,id,startX:e.clientX,origWidth:Number(el.maxWidth||el.width||320),scale});
  };

  const handleImageFile=(setter)=>e=>{
    const input=e.target;
    const selected=input.files?.[0]||null;
    if(selected&&selected.size>2*1024*1024){
      input.value='';
      setter(null);
      setMsg('File terlalu besar. Maks 2MB');
      alert('File tidak bisa diupload. Ukuran maksimal 2MB.');
      return;
    }
    setter(selected);
  };

  const saveTemplate=async e=>{
    e.preventDefault();
    setMsg('');
    setSaving(true);
    try{
      const fd=new FormData();
      fd.append('type',type);
      fd.append('name',name||`Template ${type}`);
      fd.append('layout_json',JSON.stringify(normalizeLayoutForSave(layout)));
      if(page1File) fd.append('page1_bg',page1File);
      if(page2File) fd.append('page2_bg',page2File);
      if(activeTemplate?.id) await certificatesAPI.updateTemplate(activeTemplate.id,fd);
      else{
        if(!page1File||!page2File){
          setMsg('Background halaman 1 dan 2 wajib diupload untuk template baru');
          setSaving(false);
          return;
        }
        await certificatesAPI.createTemplate(fd);
      }
      setMsg('Template sertifikat berhasil disimpan');
      setPage1File(null);
      setPage2File(null);
      await load();
    }catch(err){
      setMsg(err.response?.data?.message||'Gagal menyimpan template');
    }finally{
      setSaving(false);
    }
  };

  const saveSignatures=async e=>{
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try{
      if(!signerMeta.signer1_cap_file&&!signer1CapFile){
        setMsg('Cap TTD 1 wajib diupload');
        setSaving(false);
        return;
      }
      const fd=new FormData();
      Object.entries(signerMeta).forEach(([k,v])=>fd.append(k,v||''));
      if(signer1File) fd.append('signer1_file',signer1File);
      if(signer1CapFile) fd.append('signer1_cap_file',signer1CapFile);
      if(signer2File) fd.append('signer2_file',signer2File);
      if(signer2CapFile) fd.append('signer2_cap_file',signer2CapFile);
      await certificatesAPI.setSignatures(fd);
      setSigner1File(null);
      setSigner1CapFile(null);
      setSigner2File(null);
      setSigner2CapFile(null);
      setMsg('Pengaturan tanda tangan berhasil disimpan');
      await load();
    }catch(err){
      setMsg(err.response?.data?.message||'Gagal menyimpan tanda tangan');
    }finally{
      setSaving(false);
    }
  };

  const previewBackground=page=>{
    if(page==='page1'){
      if(page1File) return URL.createObjectURL(page1File);
      if(activeTemplate?.page1_background_file) return fileUrl(activeTemplate.page1_background_file);
    }
    if(page==='page2'){
      if(page2File) return URL.createObjectURL(page2File);
      if(activeTemplate?.page2_background_file) return fileUrl(activeTemplate.page2_background_file);
    }
    return '';
  };

  const renderElement=(e,page)=>{
    const displayEl=getDisplayElement(e);
    const selectedNow=selected.page===page&&selected.id===e.id;
    const base={position:'absolute',left:px(displayEl.x),top:px(displayEl.y),width:displayEl.width?px(displayEl.width):'auto',height:displayEl.height?px(displayEl.height):'auto',cursor:'move',outline:selectedNow?'2px solid #0ea5e9':'1px dashed rgba(14,165,233,.5)',padding:'.2rem',boxShadow:selectedNow?'0 0 0 4px rgba(14,165,233,.12)':'none'};

    if(displayEl.kind==='text'){
      const previewText=resolvePreviewText({el:displayEl,meta:signerMeta});
      const textStyle={
        ...base,
        width:displayEl.width?px(displayEl.width):displayEl.maxWidth?px(displayEl.maxWidth):'auto',
        maxWidth:displayEl.maxWidth?px(displayEl.maxWidth):'none',
        fontSize:px(displayEl.fontSize||24),
        fontFamily:displayEl.fontFamily||'Arial',
        fontWeight:displayEl.fontWeight||600,
        color:displayEl.color||'#1f2937',
        textAlign:displayEl.align||'left',
        whiteSpace:'pre-wrap',
        background:selectedNow?'rgba(255,255,255,.55)':'transparent'
      };
      return <div key={e.id} style={textStyle} onMouseDown={ev=>onMouseDown(ev,page,e.id)}>
        {displayEl.key==='custom'
          ? <span dangerouslySetInnerHTML={{__html:formatInlineBoldHtml(previewText)}} />
          : previewText}
        {selectedNow&&<button type="button" className="cert-resize-handle" onMouseDown={ev=>onResizeStart(ev,page,e.id)} aria-label="Resize text width" style={{position:'absolute',right:-8,bottom:-8,width:16,height:16,borderRadius:'50%',border:'none',background:'#0ea5e9',cursor:'ew-resize'}}/>}
      </div>;
    }

    if(displayEl.kind==='ttd_group'){
      const isSigner1=displayEl.key==='signer1';
      const signerName=isSigner1?(signerMeta.signer1_name||'Nama Penandatangan 1'):(signerMeta.signer2_name||'Nama Penandatangan 2');
      const signerTitle=isSigner1?(signerMeta.signer1_title||'Rektor'):(signerMeta.signer2_title||'Jabatan Penandatangan 2');
      const signerNip=isSigner1?(signerMeta.signer1_nip||'0123456789'):(signerMeta.signer2_nip||'0123456789');
      const signerFontSize=Number(displayEl.fontSize||22);
      const signerFontFamily=displayEl.fontFamily||'Arial';
      const width=Number(displayEl.width||320);
      const titleGap=Number(displayEl.titleGap||(isSigner1?38:0));
      const spaceGap=Number(displayEl.spaceGap||(isSigner1?84:46));
      const spaceHeight=Number(displayEl.spaceHeight||(isSigner1?120:110));
      const nameGap=Number(displayEl.nameGap||(isSigner1?214:166));
      const nipGap=Number(displayEl.nipGap||(isSigner1?248:200));
      return <div key={e.id} style={{...base,background:'rgba(255,255,255,.18)',padding:0}} onMouseDown={ev=>onMouseDown(ev,page,e.id)}>
        {isSigner1&&<div style={{position:'absolute',left:0,top:0,width:px(width),fontSize:signerFontSize,fontFamily:signerFontFamily,lineHeight:1.25,textAlign:'left'}}>{signerMeta.sample_date_text||'Palembang, 19 Mei 2026'}</div>}
        <div style={{position:'absolute',left:0,top:px(titleGap),width:px(width),fontSize:signerFontSize,fontFamily:signerFontFamily,lineHeight:1.25,textAlign:'left',whiteSpace:'nowrap'}}>{signerTitle}</div>
        <div style={{position:'absolute',left:0,top:px(spaceGap),width:px(width),height:px(spaceHeight),border:'1px dashed rgba(14,165,233,.55)',background:'rgba(14,165,233,.06)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,color:'#0f766e'}}>AREA TTD</div>
        <div style={{position:'absolute',left:0,top:px(nameGap),width:px(width),fontWeight:700,fontSize:signerFontSize,fontFamily:signerFontFamily,lineHeight:1.25,textAlign:'left',whiteSpace:'nowrap'}}>{signerName}</div>
        <div style={{position:'absolute',left:0,top:px(nipGap),width:px(width),fontSize:Math.max(10,signerFontSize-2),fontFamily:signerFontFamily,lineHeight:1.25,textAlign:'left'}}>{`NIP. ${signerNip}`}</div>
      </div>;
    }

    if(displayEl.kind==='ttd_space'){
      return <div key={e.id} style={{...base,background:'rgba(14,165,233,.06)',border:'1px dashed rgba(14,165,233,.5)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,color:'#0f766e'}} onMouseDown={ev=>onMouseDown(ev,page,e.id)}>AREA TTD</div>;
    }
    if(displayEl.kind==='cap_image'){
      return <div key={e.id} style={{...base,background:'rgba(255,255,255,.88)',border:'1px dashed rgba(59,130,246,.5)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,color:'#1d4ed8',borderRadius:'50%'}} onMouseDown={ev=>onMouseDown(ev,page,e.id)}>CAP {displayEl.key==='signer1'?'1':'2'}</div>;
    }
    if(displayEl.kind==='sign_image'){
      return <div key={e.id} style={{...base,background:'rgba(255,255,255,.88)',border:'1px dashed rgba(99,102,241,.5)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:12,color:'#4338ca'}} onMouseDown={ev=>onMouseDown(ev,page,e.id)}>TTD {displayEl.key==='signer1'?'1':'2'}</div>;
    }
    if(displayEl.kind==='qr'){
      return <div key={e.id} style={{...base,background:'rgba(255,255,255,.85)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:11}} onMouseDown={ev=>onMouseDown(ev,page,e.id)}>QR</div>;
    }
    if(displayEl.kind==='participant_photo'){
      return <div key={e.id} style={{...base,background:'rgba(255,255,255,.9)',border:'1px dashed rgba(14,165,233,.65)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:12,color:'#0369a1',overflow:'hidden'}} onMouseDown={ev=>onMouseDown(ev,page,e.id)}>PAS FOTO 3×4</div>;
    }
    return null;
  };

  const renderPagePreview=page=>{
    const bg=previewBackground(page);
    return <div className="cert-editor-stage-wrap" style={{overflow:'auto'}}>
      <div style={{position:'relative',width:px(CANVAS_PRESET.width*zoom/100),height:px(CANVAS_PRESET.height*zoom/100),margin:'0 auto',background:'#fff',backgroundImage:bg?`url(${bg})`:'none',backgroundSize:'cover',backgroundPosition:'center',transformOrigin:'top left'}}>
        <div style={{position:'absolute',left:0,top:0,width:px(CANVAS_PRESET.width),height:px(CANVAS_PRESET.height),transform:`scale(${zoom/100})`,transformOrigin:'top left'}}>
          {(layout[page]?.elements||[]).map(el=>renderElement(el,page))}
        </div>
      </div>
    </div>;
  };

  if(loading) return <div className="card">Memuat editor sertifikat...</div>;

  return <div className="cert-editor-shell">
    <div className="ph cert-editor-header cert-editor-header-inline">
      <h1>Editor Sertifikat</h1>
      <p>Atur template, posisi elemen, CAP, dan tanda tangan dari satu area kerja.</p>
      <div className="cert-editor-zoom-inline">
        <label className="form-label" style={{marginBottom:0}}>Zoom</label>
        <button type="button" className="btn btn-outline cert-editor-zoom-btn" onClick={()=>adjustZoom(-5)} aria-label="Zoom out">−</button>
        <input type="range" min="25" max="100" step="5" value={zoom} onChange={e=>setZoom(Number(e.target.value))}/>
        <strong>{zoom}%</strong>
        <button type="button" className="btn btn-outline cert-editor-zoom-btn" onClick={()=>adjustZoom(5)} aria-label="Zoom in">+</button>
      </div>
    </div>

    {msg&&<div className="alert alert-info cert-editor-alert">{msg}</div>}

    <div className="cert-editor-grid">
      <div className="cert-editor-left cert-tools-panel">
        <form className="card admin-card-section cert-editor-card" onSubmit={saveTemplate}>
          <h2 className="card-title">Template Aktif</h2>
          <div className="form-group">
            <label className="form-label">Tipe Sertifikat</label>
            <select className="form-select" value={type} onChange={e=>setType(e.target.value)}>
              {TYPES.map(opt=><option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Nama Template</label>
            <input className="form-input" value={name} onChange={e=>setName(e.target.value)} placeholder="Nama template"/>
          </div>
          <div className="form-group">
            <label className="form-label">Background Halaman 1 (maks 2MB)</label>
            <input className="form-input" type="file" accept="image/*" onChange={handleImageFile(setPage1File)}/>
          </div>
          <div className="form-group">
            <label className="form-label">Background Halaman 2 (maks 2MB)</label>
            <input className="form-input" type="file" accept="image/*" onChange={handleImageFile(setPage2File)}/>
          </div>
          <div className="admin-inline-note cert-editor-note">Template aktif tetap memakai layout dua halaman dengan preview canvas penuh.</div>
          <button className="btn btn-primary" type="submit" disabled={saving}>{saving?'Menyimpan...':'Simpan Template'}</button>
        </form>

        <form className="card admin-card-section cert-editor-card cert-meta-panel" onSubmit={saveSignatures}>
          <div className="cert-panel-head">
            <h2 className="card-title">Metadata Penandatangan</h2>
          </div>
          <div className="cert-panel-body">
            <div className="cert-compact-grid cert-compact-grid-2">
              <div className="form-group cert-span-2"><label className="form-label">Tanggal Contoh</label><input className="form-input" value={signerMeta.sample_date_text} onChange={e=>setSignerMeta(prev=>({...prev,sample_date_text:e.target.value}))}/></div>
            </div>
            <div className="cert-meta-block">
              <div className="cert-meta-block-head">Penandatangan 1</div>
              <div className="cert-compact-grid cert-compact-grid-2">
                <div className="form-group"><label className="form-label">Nama</label><input className="form-input" value={signerMeta.signer1_name} onChange={e=>setSignerMeta(prev=>({...prev,signer1_name:e.target.value}))}/></div>
                <div className="form-group"><label className="form-label">Jabatan</label><input className="form-input" value={signerMeta.signer1_title} onChange={e=>setSignerMeta(prev=>({...prev,signer1_title:e.target.value}))}/></div>
                <div className="form-group cert-span-2"><label className="form-label">NIP</label><input className="form-input" value={signerMeta.signer1_nip} onChange={e=>setSignerMeta(prev=>({...prev,signer1_nip:e.target.value}))}/></div>
                <div className="form-group"><label className="form-label">File TTD (maks 2MB)</label><input className="form-input" type="file" accept="image/*" onChange={handleImageFile(setSigner1File)}/></div>
                <div className="form-group"><label className="form-label">File CAP (maks 2MB)</label><input className="form-input" type="file" accept="image/*" onChange={handleImageFile(setSigner1CapFile)}/></div>
              </div>
            </div>
            <div className="cert-meta-block">
              <div className="cert-meta-block-head">Penandatangan 2</div>
              <div className="cert-compact-grid cert-compact-grid-2">
                <div className="form-group"><label className="form-label">Nama</label><input className="form-input" value={signerMeta.signer2_name} onChange={e=>setSignerMeta(prev=>({...prev,signer2_name:e.target.value}))}/></div>
                <div className="form-group"><label className="form-label">Jabatan</label><input className="form-input" value={signerMeta.signer2_title} onChange={e=>setSignerMeta(prev=>({...prev,signer2_title:e.target.value}))}/></div>
                <div className="form-group cert-span-2"><label className="form-label">NIP</label><input className="form-input" value={signerMeta.signer2_nip} onChange={e=>setSignerMeta(prev=>({...prev,signer2_nip:e.target.value}))}/></div>
                <div className="form-group"><label className="form-label">File TTD (maks 2MB)</label><input className="form-input" type="file" accept="image/*" onChange={handleImageFile(setSigner2File)}/></div>
                <div className="form-group"><label className="form-label">File CAP (maks 2MB)</label><input className="form-input" type="file" accept="image/*" onChange={handleImageFile(setSigner2CapFile)}/></div>
              </div>
            </div>
          </div>
          <div className="cert-panel-actions">
            <button className="btn btn-outline" type="submit" disabled={saving}>{saving?'Menyimpan...':'Simpan Penandatangan'}</button>
          </div>
        </form>
      </div>

      <div className="cert-editor-right">
        <div className="card admin-card-section cert-editor-card cert-editor-canvas-card">
          <h2 className="card-title" style={{marginBottom:0}}>Canvas Editor</h2>
          <div className="admin-action-group cert-editor-toolbar">
            <button type="button" className="btn btn-outline" onClick={()=>setActivePreviewTab('page1')}>Halaman 1</button>
            <button type="button" className="btn btn-outline" onClick={()=>setActivePreviewTab('page2')}>Halaman 2</button>
            <button type="button" className="btn btn-outline" onClick={()=>addTextElement(activePreviewTab)}>Tambah Teks</button>
            <button type="button" className="btn btn-outline" onClick={()=>addQrElement(activePreviewTab)}>Tambah QR</button>
            <button type="button" className="btn btn-outline" onClick={()=>addParticipantPhotoElement(activePreviewTab)}>Tambah Pas Foto 3×4</button>
            <button type="button" className="btn btn-outline" onClick={()=>addSignerTemplateElements('signer1')}>Template TTD 1</button>
            <button type="button" className="btn btn-outline" onClick={()=>addSignerTemplateElements('signer2')}>Template TTD 2</button>
            <button type="button" className="btn btn-outline" onClick={()=>addSignerVisualElement('cap_image','signer1')}>Tambah CAP 1</button>
            <button type="button" className="btn btn-outline" onClick={()=>addSignerVisualElement('sign_image','signer1')}>Tambah Gambar TTD 1</button>
            <button type="button" className="btn btn-outline" onClick={()=>addSignerVisualElement('cap_image','signer2')}>Tambah CAP 2</button>
            <button type="button" className="btn btn-outline" onClick={()=>addSignerVisualElement('sign_image','signer2')}>Tambah Gambar TTD 2</button>
          </div>
          <div className="admin-inline-note cert-editor-note">Pilih halaman aktif, lalu tambahkan elemen dan atur posisinya langsung di canvas.</div>
          <div className="glass-inline-note cert-editor-mobile-note">Di layar kecil, toolbar akan menumpuk ke bawah dan area canvas bisa digeser untuk menjaga editor tetap bisa dipakai.</div>
          <div className="cert-editor-preview">{renderPagePreview(activePreviewTab)}</div>
        </div>

        <div className="card cert-inspector-panel cert-editor-card">
          <div className="cert-panel-head">
            <h2 className="card-title">Inspector</h2>
          </div>
          <div className="cert-panel-body">
            {!selectedDisplayEl&&<div className="admin-inline-note">Pilih elemen di canvas untuk mengubah posisinya.</div>}
            {selectedDisplayEl&&<div className="cert-compact-grid cert-inspector-grid" style={{gridTemplateColumns:'repeat(10,minmax(0,1fr))',gap:'8px 10px',alignItems:'start'}}>
              <div className="form-group" style={{gridColumn:'span 1'}}><label className="form-label">Jenis</label><input className="form-input" value={selectedDisplayEl.kind} readOnly/></div>
              {selectedDisplayEl.kind==='text'&&<div className="form-group" style={{gridColumn:'span 2'}}><label className="form-label">Field Teks</label><select className="form-select" value={selectedDisplayEl.key||'custom'} onChange={e=>updateSelectedElement({key:e.target.value})}>{TEXT_KEY_OPTIONS.map(opt=><option key={opt.value} value={opt.value}>{opt.label}</option>)}</select></div>}
              {['cap_image','sign_image','ttd_group'].includes(selectedDisplayEl.kind)&&<div className="form-group" style={{gridColumn:'span 2'}}><label className="form-label">Target</label><select className="form-select" value={selectedDisplayEl.key||'signer1'} onChange={e=>updateSelectedElement({key:e.target.value})}><option value="signer1">Penandatangan 1</option><option value="signer2">Penandatangan 2</option></select></div>}
              {(selectedDisplayEl.kind!=='text' || selectedDisplayEl.maxWidth!=null || selectedDisplayEl.width!=null)&&<div className="form-group" style={{gridColumn:'span 1'}}><label className="form-label">Lebar</label><input className="form-input" type="number" value={selectedDisplayEl.width||selectedDisplayEl.maxWidth||0} onChange={e=>selectedDisplayEl.kind==='text'?updateSelectedElement({width:Number(e.target.value||0),maxWidth:Number(e.target.value||0)}):updateSelectedElement({width:Number(e.target.value||0)})}/></div>}
              {selectedDisplayEl.kind!=='text'&&<div className="form-group" style={{gridColumn:'span 1'}}><label className="form-label">Tinggi</label><input className="form-input" type="number" value={selectedDisplayEl.height||0} onChange={e=>updateSelectedElement({height:Number(e.target.value||0)})}/></div>}
              {['text','ttd_group'].includes(selectedDisplayEl.kind)&&<div className="form-group" style={{gridColumn:'span 1'}}><label className="form-label">Ukuran Font</label><input className="form-input" type="number" value={selectedDisplayEl.fontSize||24} onChange={e=>updateSelectedElement({fontSize:Number(e.target.value||24)})}/></div>}
              {['text','ttd_group'].includes(selectedDisplayEl.kind)&&<div className="form-group" style={{gridColumn:'span 2'}}><label className="form-label">Font Family</label><select className="form-select" value={selectedDisplayEl.fontFamily||'Arial'} onChange={e=>updateSelectedElement({fontFamily:e.target.value})}>{FONT_OPTIONS.map(font=><option key={font} value={font}>{font}</option>)}</select></div>}
              {selectedDisplayEl.kind==='text'&&<div className="form-group" style={{gridColumn:'span 1'}}><label className="form-label">Warna</label><input className="form-input cert-color-input" type="color" value={selectedDisplayEl.color||'#1f2937'} onChange={e=>updateSelectedElement({color:e.target.value})}/></div>}
              {selectedDisplayEl.kind==='text'&&<div className="form-group" style={{gridColumn:'span 1'}}><label className="form-label">Align</label><select className="form-select" value={selectedDisplayEl.align||'left'} onChange={e=>updateSelectedElement({align:e.target.value})}><option value="left">Left</option><option value="center">Center</option><option value="right">Right</option></select></div>}
              {selectedDisplayEl.kind==='text'&&selectedDisplayEl.key==='custom'&&<div className="form-group" style={{gridColumn:'1 / -1'}}><label className="form-label">Teks Bebas</label><textarea className="form-textarea" rows={4} value={selectedDisplayEl.customText||''} onChange={e=>updateSelectedElement({customText:e.target.value})}/></div>}
              <div className="form-group" style={{gridColumn:'1 / -1'}}>
                <label className="form-label">Rata halaman</label>
                <div style={{display:'grid',gridTemplateColumns:'repeat(6,minmax(0,1fr))',gap:6}}>
                  <button type="button" className="btn btn-outline" onClick={()=>alignSelectedElement('top')}>Atas</button>
                  <button type="button" className="btn btn-outline" onClick={()=>alignSelectedElement('bottom')}>Bawah</button>
                  <button type="button" className="btn btn-outline" onClick={()=>alignSelectedElement('center-y')}>Tengah Y</button>
                  <button type="button" className="btn btn-outline" onClick={()=>alignSelectedElement('left')}>Kiri</button>
                  <button type="button" className="btn btn-outline" onClick={()=>alignSelectedElement('right')}>Kanan</button>
                  <button type="button" className="btn btn-outline" onClick={()=>alignSelectedElement('center-x')}>Tengah X</button>
                </div>
              </div>
              <div className="admin-action-group-tight cert-editor-layer-actions" style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:6,gridColumn:'1 / -1'}}>
                <button type="button" className="btn btn-outline" onClick={()=>reorderSelectedElement('up')}>Naik Layer</button>
                <button type="button" className="btn btn-outline" onClick={()=>reorderSelectedElement('down')}>Turun Layer</button>
                <button type="button" className="btn btn-danger" onClick={removeSelectedElement}>Hapus Elemen</button>
              </div>
            </div>}
          </div>
        </div>
      </div>
    </div>
  </div>;
}
