// A train commits to a branch as its front wheels pass the switch. Later changes
// affect only following trains. The topology is independent of viewport and motion.
export function network(count) {
  if (count === 2) return [["p0","p1"]];
  if (count === 3) return [["p0","s1"],["p1","p2"]];
  if (count === 4) return [["s1","s2"],["p0","p1"],["p2","p3"]];
  throw RangeError("A network needs two to four platforms");
}

export function drawPlan(width, height, count, vertical = width < 650 || width < height * 1.15) {
  const branches = network(count);
  const cross = (i) => (i + 0.5) / count;
  const platformSpace = Math.min(224,Math.max(145,width*.17));
  const point = (lane, depth) => vertical
    ? {x: 6 + lane * (width - 12), y: 25 + depth * (height - 53)}
    : {x: 43 + depth * (width - platformSpace - 46), y: 5 + lane * (height - 10)};
  const nodes = { entry: point(0.5, 0), s0: point(0.5, count === 2 ? 0.45 : 0.34) };
  if (count === 3) nodes.s1 = point((cross(1) + cross(2)) / 2, 0.66);
  if (count === 4) { nodes.s1 = point(0.25, 0.66); nodes.s2 = point(0.75, 0.66); }
  for (let i=0;i<count;i++) nodes["p"+i] = point(cross(i), 0.96);
  const edges = [["entry","s0"]];
  branches.forEach((targets,i) => targets.forEach(to => edges.push(["s"+i,to])));
  const curves = new Map(edges.map(([from,to]) => {
    const a=nodes[from], d=nodes[to];
    const b=vertical ? {x:a.x,y:a.y+(d.y-a.y)*0.46} : {x:a.x+(d.x-a.x)*0.46,y:a.y};
    const c=vertical ? {x:d.x,y:a.y+(d.y-a.y)*0.57} : {x:a.x+(d.x-a.x)*0.57,y:d.y};
    return [from+"-"+to,[a,b,c,d]];
  }));
  return {width,height,count,vertical,nodes,edges,curves};
}

export function onTrack(plan, from, to, t) {
  const [a,b,c,d] = plan.curves.get(from+"-"+to);
  const u = 1-t;
  return {
    x:u*u*u*a.x+3*u*u*t*b.x+3*u*t*t*c.x+t*t*t*d.x,
    y:u*u*u*a.y+3*u*u*t*b.y+3*u*t*t*c.y+t*t*t*d.y,
    angle:Math.atan2(u*u*(b.y-a.y)+2*u*t*(c.y-b.y)+t*t*(d.y-c.y),u*u*(b.x-a.x)+2*u*t*(c.x-b.x)+t*t*(d.x-c.x)),
  };
}
