const diagramNotes = {
  fractions:"把同一个长方形分成 8 份，染色的是 3/8。",
  percent:"三根条形用同一刻度。90% 加上它自己的 20%，得到原来的 108%。",
  algebra:"两条都从同一点开始。把第二条多出的 6 支去掉，就剩两份一样多的笔。",
  area:"两个三角形的顶点在同一条水平线上，所以到下方底边的高一样。",
  pyth:"直角的对边是斜边。图示的直角边为 3 和 4。",
  circle:"四分之一圆。绿色弧线占整个圆周的四分之一。",
  count:"选上衣再选裤子。每件上衣对应两个分支，一共六个结果。",
  probability:"第一次抽蓝后不放回。右边还剩 4 个球，蓝球只剩 1 个。",
  divisibility:"在这条数轴上，相邻两个符合条件的数都相差 12。",
  stats:"每一格代表 1 人。身高、分数或时间的单位都应该先从题图找。",
  similar:"对应的边乘相同倍数，按比例放大。图中 2×2 方格放大成 4×4 方格。",
  strategy:"用三个时间点提醒自己切换任务。最后留 4 分钟检查。",
  repair:"做错 → 找到错的一步 → 换题和隔天重做 → 讲清第一步。"
};
function drawLessonDiagrams() {
  for(const canvas of document.querySelectorAll("canvas[data-diagram]")) {
    if(canvas.dataset.painted)continue;
    canvas.dataset.painted="true";
    const c=canvas.getContext("2d");
    c.scale(2,2);c.lineWidth=1.8;c.lineJoin="round";c.lineCap="round";
    const ink="#30271f", accent="#745023", light="#efe0bc", paper="#faf5ec", border="#b6a383", blue="#385e96";
    c.fillStyle=paper;c.fillRect(0,0,440,178);
    const label=(s,x,y,align="left",color=ink)=>{c.fillStyle=color;c.font="600 15px 'Noto Sans SC','Microsoft YaHei',sans-serif";c.textAlign=align;c.fillText(s,x,y);};
    const box=(x,y,w,h,fill="#fff",stroke=border)=>{c.fillStyle=fill;c.strokeStyle=stroke;c.fillRect(x,y,w,h);c.strokeRect(x,y,w,h);};
    const line=(coords,color=accent,dash=[])=>{c.strokeStyle=color;c.setLineDash(dash);c.beginPath();coords.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.setLineDash([]);};
    const polygon=(coords,fill=light)=>{c.fillStyle=fill;c.strokeStyle=accent;c.beginPath();coords.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();c.stroke();};
    const ball=(x,y,color,r=13)=>{c.fillStyle=color;c.strokeStyle=accent;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.stroke();};
    switch(canvas.dataset.diagram) {
      case "fractions":
        for(let i=0;i<8;i++) box(44+i*44,66,44,42,i<3?light:"#fff");
        label("3 份",110,52,"center");label("总共 8 份",220,143,"center");
        break;
      case "percent":
        ["原来的量","减少以后","再次增加"].forEach((s,i)=>label(s,21,45+i*42));
        [100,90,108].forEach((n,i)=>{box(112,28+i*42,n*2.3,22,i===1?"#e2ebf5":light);label(n+"%",118+n*2.3,45+i*42);});
        break;
      case "algebra":
        label("第一盒",22,55);label("第二盒",22,104);
        box(98,32,172,31,light);box(98,81,172,31,light);box(270,81,66,31,"#e2ebf5");
        label("x 支",184,53,"center");label("x 支",184,102,"center");label("6 支",303,102,"center");
        line([[98,127],[98,137],[336,137],[336,127]],border);label("两盒共 38 支",216,160,"center");
        break;
      case "area":
        line([[50,38],[398,38]],border,[4,6]);line([[50,132],[398,132]],border,[4,6]);
        polygon([[62,132],[87,38],[166,132]]);polygon([[232,132],[342,38],[394,132]],"#e2ebf5");
        line([[87,38],[87,132]],accent,[4,4]);line([[342,38],[342,132]],blue,[4,4]);
        label("底 3",112,155,"center");label("底 5",315,155,"center");label("同高",206,85,"center");
        break;
      case "pyth":
        polygon([[141,141],[141,32],[301,141]]);
        line([[141,122],[159,122],[159,141]]);
        label("3",122,94);label("4",217,163);label("5（斜边）",248,68);
        break;
      case "circle":
        ball(195,92,"#fff",63);
        c.fillStyle=light;c.strokeStyle=accent;c.beginPath();c.moveTo(195,92);c.lineTo(258,92);c.arc(195,92,63,0,Math.PI/2);c.closePath();c.fill();c.stroke();
        label("90°",202,116);label("半径 r",202,83);label("占 1/4 圈",285,116);
        break;
      case "count":
        [42,89,136].forEach((y,i)=>{
          label("上衣 "+(i+1),40,y);line([[118,y-5],[192,y-5],[228,y-17]],border);line([[192,y-5],[228,y+9]],border);
          label("配裤子 A",240,y-10);label("配裤子 B",240,y+17);
        });
        break;
      case "probability":
        label("第一次之前",102,50,"center");[40,74,108,142,176].forEach((x,i)=>ball(x,82,i<2?"#91bceb":"#ebaf8b"));
        line([[203,82],[241,82],[232,73]]);line([[241,82],[232,91]]);label("不放回",222,120,"center");
        label("第二次之前",335,50,"center");[276,313,350,387].forEach((x,i)=>ball(x,82,i===0?"#91bceb":"#ebaf8b"));
        label("2 / 5",102,145,"center");label("1 / 4",335,145,"center");
        break;
      case "divisibility":
        line([[31,93],[409,93]]);
        [49,162,275,388].forEach((x,i)=>{ball(x,93,light,7);label(String(1+i*12),x,125,"center");if(i<3)label("+12",x+57,65,"center");});
        break;
      case "stats":
        line([[66,27],[66,141],[391,141]],accent);
        [1,2,3,4].forEach((i)=>{const y=141-25*i;line([[66,y],[373,y]],border,[3,4]);label(String(i),52,y+4,"center");});
        [[104,2,"70"],[188,4,"80"],[272,3,"90"]].forEach(([x,n,s])=>{box(x,141-25*n,52,25*n,light);label(s,x+26,163,"center");});
        label("人数",75,23);label("分数",380,162);
        break;
      case "similar":
        [[74,55,2],[233,33,4]].forEach(([x,y,n])=>{for(let i=0;i<n;i++)for(let j=0;j<n;j++)box(x+i*23,y+j*23,23,23,i%2===j%2?light:"#fff");});
        label("面积 4 小格",97,139,"center");label("面积 16 小格",279,147,"center");label("边长 ×2",185,83,"center");
        break;
      case "wk-space":
        for(let x=88;x<=352;x+=33) line([[x,29],[x,149]],border,[2,4]);
        for(let y=39;y<=138;y+=33) line([[88,y],[352,y]],border,[2,4]);
        line([[220,24],[220,149]],blue);line([[88,105],[352,105]]);
        line([[154,72],[286,72]],blue,[4,4]);ball(154,72,light,6);ball(286,72,light,6);
        label("P′ (−2,1)",149,57,"right");label("P (2,1)",294,57);label("纵轴",226,25,"left",blue);
        break;
      case "wk-patterns":
        line([[44,94],[398,94]]);
        [4,7,10,13].forEach((n,i)=>{
          const x=70+i*100;
          ball(x,94,light,7);label(String(n),x,125,"center");
          if(i<3) label("+3",x+50,80,"center",blue);
        });
        line([[70,69],[70,46],[370,46],[370,69]],border);label("首尾相加",220,35,"center");
        break;
      case "wk-data":
        line([[72,28],[72,138],[385,138]]);
        [0,2,4,6].forEach((n,i)=>label(String(n),72+i*90,160,"center"));
        [8,16].forEach((n,i)=>{const y=94-i*44;line([[72,y],[342,y]],border,[4,4]);label(String(n),58,y+5,"right");});
        line([[72,138],[162,94],[252,94],[342,50]],blue);
        [[162,94],[252,94],[342,50]].forEach(([x,y])=>ball(x,y,light,5));
        label("累计路程（米）",76,24);label("分钟",360,159);label("停留",207,82,"center");
        break;
      case "wk-factors":
        label("3 的指数",77,33);label("2 的指数",333,33);
        [0,1,2].forEach((power,i)=>label(String(power),160+i*60,55,"center",blue));
        [0,1].forEach((power,row)=>{
          label(String(power),354,83+42*row,"center",blue);
          [0,1,2].forEach((j)=>{box(136+j*60,64+42*row,48,30,light);label(String(2**power*3**j),160+j*60,85+42*row,"center");});
        });
        label("2 种 × 3 种 = 6 个正因数",220,159,"center");
        break;
      case "wk-venn":
        ball(165,93,"#e2ebf5",60);
        c.save();c.globalAlpha=.63;ball(239,93,light,60);c.restore();
        label("画画 14",109,26);label("合唱 12",244,26);
        label("9",152,99,"center");label("5",202,99,"center");label("7",251,99,"center");
        break;
      case "wk-line":
        line([[92,21],[92,146],[359,146]]);
        [[92,125],[162,83],[232,41]].forEach(([x,y],i)=>{
          if(i) {line([[x,146],[x,y]],border,[3,4]);label(String(i),x,167,"center");}
          line([[92,y],[x,y]],border,[3,4]);
        });
        line([[92,125],[232,41]],blue);
        [[92,125],[162,83],[232,41]].forEach(([x,y],i)=>{ball(x,y,light,5);label(`(${i},${2*i+1})`,x+12,y+8);});
        label("y",74,25);label("x",362,149);label("每右移 1 格，升 2 格",277,95,"center",blue);
        break;
      case "strategy":
        [[32,135,"先扫前段","#d8e9b2"],[167,135,"挑中后段","#b9dcc5"],[302,54,"回看","#e2ebf5"],[356,36,"检查","#f6ddb9"]].forEach(([x,w,s,color])=>{box(x,70,w,31,color);label(s,x+w/2,59,"center");});
        [[32,0],[167,15],[302,30],[356,36],[392,40]].forEach(([x,n])=>label(n+"′",x,125,"center"));
        break;
      case "repair":
        ["做错","写第一步","重做","说清方法"].forEach((word,i)=>{const x=20+105*i;box(x,66,82,41,i%2?light:"#fff");label(word,x+41,92,"center");if(i<3)line([[x+85,87],[x+100,87],[x+94,81]]);});
        label("隔天遮住答案再做一次",220,140,"center");
        break;
    }
  }
}
