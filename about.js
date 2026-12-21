(() => {
 const canvas = document.querySelector('.planet canvas')
 const ctx = canvas.getContext('2d')
 if (!ctx) return
 // Scanline intersections from Natural Earth 1:110m land, in tenths of a degree.
 const rows = [[],[],[],[],[],[],[],[688,705],[],[1666,1704],[1678,1713],[1456,1476,1476,1479,1706,1732],[1449,1483,1720,1742,1750,1758],[1747,1770],[1416,1442,1449,1473,1747,1784],[1398,1500,1743,1750,1754,1757],[1369,1371,1384,1507,1730,1741],[182,261,1150,1239,1350,1371,1379,1514],[182,290,1158,1277,1332,1527],[175,305,1151,1531],[166,319,1148,1535],[154,326,1141,1532],[149,326,1135,1139,1142,1531],[145,352,438,473,1134,1519],[-703,-419,144,355,434,478,1138,1508],[-701,-408,136,352,437,483,1157,1493,1650,1660],[-702,-398,128,349,444,488,1208,1478],[-707,-395,119,368,440,494,1222,1461,1774,1786],[-730,-391,117,396,444,498,1229,1231,1235,1380,1412,1456],[-755,-389,121,406,471,504,1249,1356,1417,1454,1666,1671],[-763,-388,125,406,485,500,1301,1360,1416,1436],[-773,-376,136,405,1326,1341,1347,1347,1364,1366,1419,1431],[-781,-364,134,403,1498,1508,1614,1618],[-788,-351,130,394,1168,1183,1204,1217,1250,1265,1407,1434,1465,1486,1608,1612],[-797,-347,128,394,1064,1128,1387,1472,1571,1575],[-810,-352,122,388,1046,1058,1343,1347,1381,1467,1483,1514,1547,1552],[-812,-379,113,396,1026,1059,1196,1204,1216,1228,1347,1450,1515,1522,1526,1531],[-798,-446,-444,-424,98,402,1013,1058,1102,1165,1189,1209,1210,1221,1325,1344,1360,1411,1508,1512],[88,420,1004,1044,1095,1171,1194,1206,1213,1227,1307,1341],[93,433,992,1033,1090,1176,1200,1245,1275,1286],[96,455,983,1018,1025,1041,1097,1097,1112,1179,1278,1280],[95,472,969,992,1010,1034,1134,1175],[-93,-51,-37,-9,53,484,954,976,1003,1032,1149,1191],[-113,494,799,817,999,1017,1165,1174,1240,1254,1261,1263],[-131,501,773,779,797,815,982,985,987,1003,1227,1264],[-139,507,763,790,801,802,985,992,1050,1066,1184,1188,1224,1235,1254,1254],[-155,434,482,511,757,799,987,996,1030,1087,1195,1195,1220,1231,1244,1250,1250,1257],[-168,428,434,451,748,802,985,1001,1009,1093,1207,1215,1236,1241],[-172,413,430,492,745,801,979,1091,1206,1206,1208,1217],[-165,393,428,522,736,808,944,957,976,1084,1199,1217],[-162,387,422,553,732,829,945,1068,1204,1223],[-163,373,411,578,729,847,938,1057,1086,1105],[-166,370,396,586,728,869,924,1066,1098,1105],[-166,367,390,597,692,904,918,1134,1206,1208],[-160,355,385,583,682,1174,1202,1215],[-148,347,371,506,508,516,552,563,604,647,666,1192,1214,1216],[-137,338,361,500,535,554,570,1202],[-115,330,332,344,347,485,512,1217],[-96,480,503,1220],[-97,157,199,270,301,316,345,1219,1302,1313],[-89,120,351,1209,1296,1319,1324,1331],[-66,104,359,1199,1265,1275,1315,1347,1351,1371],[-59,-52,2,106,359,1206,1264,1295,1360,1407],[-87,-7,124,153,213,233,271,492,538,1189,1205,1213,1263,1291,1386,1410],[-95,-2,84,92,95,97,160,171,203,233,265,493,533,1180,1214,1222,1253,1274,1399,1419],[-88,7,82,96,142,177,193,240,261,273,290,495,529,534,542,1212,1218,1294,1400,1416],[-90,30,86,95,113,147,188,278,416,481,526,1308,1399,1414,1425,1435],[-15,80,102,130,156,286,393,474,510,1354,1415,1454],[-13,124,137,297,325,365,374,474,521,522,531,1372,1419,1421],[-21,373,388,509,515,1385,1419,1434],[-46,1401,1419,1428],[-55,-51,11,1405,1422,1440],[-50,12,38,1409,1418,1433,1565,1577],[-93,-60,-47,3,49,1413,1417,1431,1560,1597],[-83,-59,-42,-12,85,99,171,185,198,1355,1556,1616],[-56,-28,81,108,126,160,211,1376,1557,1631],[-58,-38,116,166,243,1401,1568,1623],[54,102,105,182,241,1490,1513,1548,1602,1633],[-483,-430,51,176,214,1559,1599,1609,1631,1720],[-500,-427,57,177,211,1632,1644,1771,1780,1794],[-519,-408,-227,-164,96,206,228,366,371,1784],[-528,-392,-238,-143,119,219,252,348,399,1800],[-538,-336,139,411,441,456,480,724,741,1800],[-518,-271,166,379,529,542,580,592,606,667,691,732,747,1800],[-547,-247,211,301,671,728,741,1598],[-557,-227,515,556,682,722,739,755,760,1288,1322,1326,1397,1501],[-557,-236,537,569,805,1189,1232,1278,1403,1436],[-578,-202,558,602,867,1119,1382,1443,1476,1500],[-697,-209,638,685,987,1125],[-728,-197,136,186,214,241,995,999],[-656,-187,106,191,213,255,932,1001],[-645,-136,940,967],[-468,-215],[],[]]
 const rad = Math.PI/180, R=204
 const points=[]
 rows.forEach((row,i)=>{
   const lat=(-60+1.55*i)*rad
   const step=1.55/Math.cos(lat)
   for(let j=0;j<row.length;j+=2){
     for(let lon=Math.ceil(row[j]/10/step)*step;lon<row[j+1]/10;lon+=step)
       points.push([lon,Math.cos(lat),Math.sin(lat)])
   }
 })
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const label=document.querySelector('.city')
 const layer=document.createElement('canvas')
 const scale=Math.min(devicePixelRatio||1,2)
 canvas.width=layer.width=600*scale
 canvas.height=layer.height=560*scale
 const g=layer.getContext('2d')
 g.scale(scale,scale)
 const light=g.createRadialGradient(240,200,16,300,280,R)
 light.addColorStop(0,'#0b3358')
 light.addColorStop(.78,'#07172f')
 light.addColorStop(.95,'#0a2450')
 light.addColorStop(1,'#2565ac')
 const ink=g.createLinearGradient(140,130,460,430)
 ink.addColorStop(0,'#96faff')
 ink.addColorStop(.45,'#16c8ff')
 ink.addColorStop(1,'#9962ff')
 const tilt=16*rad, c=Math.cos(tilt),s=Math.sin(tilt)
 let center=65, pin
 function project(lon,cosLat,sinLat){
   const a=(lon-center)*rad,z=cosLat*Math.cos(a)
   return [300+R*cosLat*Math.sin(a),280-R*(sinLat*c-z*s),z*c+sinLat*s]
 }
 function sphere(time){
   center=65+Math.sin(time*.00034)*7
   g.clearRect(0,0,600,560)
   g.beginPath();g.arc(300,280,R,0,Math.PI*2)
   g.shadowColor='#147eff';g.shadowBlur=28*scale;g.fillStyle=light;g.fill()
   g.shadowBlur=0;g.strokeStyle=ink;g.stroke()
   g.beginPath()
   for(let i=-180;i<180;i+=20){
     for(const parallel of [true,false]){
       if(parallel&&Math.abs(i)>85)continue
       let pen=false
       for(let n=-180;n<=180;n+=3){
         if(!parallel&&Math.abs(n)>90)continue
         const lat=(parallel?i:n)*rad
         const [x,y,z]=project(parallel?n:i,Math.cos(lat),Math.sin(lat))
         if(z>0){if(pen)g.lineTo(x,y);else g.moveTo(x,y)}
         pen=z>0
       }
     }
   }
   g.strokeStyle='#69d9ff26';g.stroke()
   g.fillStyle=ink;g.beginPath()
   for(const point of points){
     const [x,y,z]=project(...point)
     if(z<=0)continue
     const r=.65+z*1.04
     g.moveTo(x+r,y);g.arc(x,y,r,0,2*Math.PI)
   }
   g.fill()
   pin=project(78.49,Math.cos(17.39*rad),Math.sin(17.39*rad))
   label.style.left=pin[0]/6+'%'
   label.style.top=pin[1]/5.6+'%'
 }
 let last=-Infinity,frame,visible=false
 function draw(t){
   if(t-last<40){frame=requestAnimationFrame(draw);return}
   last=t
   sphere(t)
   ctx.drawImage(layer,0,0)
   ctx.save();ctx.scale(scale,scale)
   const [x,y]=pin
   for(const [i,angle] of [-.39,.49].entries()){
     ctx.save();ctx.translate(300,280);ctx.rotate(angle)
     ctx.strokeStyle=i?'#ad83ff66':'#5be4ff88'
     ctx.beginPath();ctx.ellipse(0,0,273,89,0,0,Math.PI);ctx.stroke()
     const a=(t*.00036+i*1.6+.42)%Math.PI
     ctx.fillStyle=i?'#bf8aff':'#88ffff';ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=14
     ctx.beginPath();ctx.arc(273*Math.cos(a),89*Math.sin(a),4,0,7);ctx.fill();ctx.restore()
   }
   ctx.strokeStyle='#76ffff';ctx.lineWidth=2
   const pulse=(t%2000)/2000
   ctx.globalAlpha=1-pulse;ctx.beginPath();ctx.arc(x,y,10+pulse*24,0,7);ctx.stroke()
   ctx.globalAlpha=1;ctx.fillStyle='white';ctx.shadowColor='cyan';ctx.shadowBlur=18
   ctx.beginPath();ctx.arc(x,y,6,0,7);ctx.fill();ctx.restore()
   if(!motion.matches&&visible)frame=requestAnimationFrame(draw)
 }
 function start(){
   cancelAnimationFrame(frame)
   last=-Infinity
   if(visible)draw(motion.matches?0:performance.now())
 }
 motion.addEventListener('change',start)
 const watch=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start()})
 watch.observe(canvas)
 const reveal=new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting){
     entry.target.classList.add('shown')
     reveal.unobserve(entry.target)
   }
 })
 document.querySelectorAll('.journey li,.pair>div,.process li,.why>div').forEach(el=>reveal.observe(el))
})()