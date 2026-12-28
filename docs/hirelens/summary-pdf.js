"use strict";
// Generate a new, text-only PDF from the same allowlisted fields the ranker sees.
// The source document and its metadata never enter the browser.
function summaryPDF(profile, industry) {
  const escape = s => s.replace(/[^\x20-\x7e]/g," ").replace(/[\\()]/g,"\\$&");
  const navy = "0.063 0.165 0.298";
  let page = navy+" rg 0 650 595 192 re f\n";
  function text(y,content,size=13,bold=false,color=navy) {
    page += color+" rg BT /"+(bold?"B":"R")+" "+size+" Tf 48 "+y+" Td ("+escape(content)+") Tj ET\n";
  }
  text(789,"HireLens    /    ANONYMISED KAGGLE SUMMARY",13,true,"1 1 1");
  text(723,profile.id,30,true,"1 1 1");
  text(687,industry,17,false,"1 1 1");
  let y=600;
  for(const field of profile.text.split(/\. (?=[A-Z][a-z]+:)/)){
    const index=field.indexOf(":");
    const label=index<0?"Summary":field.slice(0,index);
    text(y,label.toUpperCase(),12,true);
    y-=26;
    let line="";
    for(const word of field.slice(index+1).replace(/\.$/,"").split(/\s+/)){
      if(line.length+word.length>62){text(y,line);y-=21;line=""}
      line=(line+" "+word).trim();
    }
    text(y,line);
    y-=49;
  }
  if(y<100)throw Error("Summary exceeds page");
  text(86,"Derived from the Kaggle Resume Dataset by Snehaan Bhawal.",11,true);
  text(63,"Only shared, predefined terms are shown. Omitted details may exist in the original.",11);
  text(43,"For demonstration only. This summary cannot verify qualifications.",11);
  const objects=[
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /R 4 0 R /B 5 0 R >> >> /Contents 6 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
    "<< /Length "+page.length+" >>\nstream\n"+page+"endstream"
  ];
  let pdf="%PDF-1.4\n",xref="xref\n0 7\n0000000000 65535 f \n";
  objects.forEach((item,i)=>{
    xref+=String(pdf.length).padStart(10,"0")+" 00000 n \n";
    pdf+=(i+1)+" 0 obj\n"+item+"\nendobj\n";
  });
  return new Blob([pdf+xref+"trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n"+pdf.length+"\n%%EOF\n"],{type:"application/pdf"});
}
