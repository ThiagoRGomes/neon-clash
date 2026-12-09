function menuItems(){
 if(stopSelectionRoll)return [];
 const root=byId(({pause:"message",round:"resultActions",victory:"resultActions"})[scene]||scene);
 if(!root)return [];
 const nodes=[...root.querySelectorAll("button,select,input:not([type=hidden]),summary,a[href]")];
 if(scene==="maps" && onlineRoom.session)nodes.push(byId("leaveRoom"));
 return nodes.filter(el=>!el.disabled && el.getClientRects().length && !el.closest("[hidden]"));
}
function menuMove(dir){
 const items=menuItems(),current=document.activeElement;
 if(!items.includes(current)){items[0]?.focus();return;}
 const point=el=>{const r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];};
 const [x,y]=point(current),horizontal=dir==="left"||dir==="right",sign=["up","left"].includes(dir)?-1:1;
 let best=null,score=Infinity;
 for(const el of items){
   const [a,b]=point(el),along=(horizontal?a-x:b-y)*sign,across=Math.abs(horizontal?b-y:a-x);
   if(along<3)continue;
   const cost=along+across*3;
   if(cost<score){score=cost;best=el;}
 }
 (best||items[(items.indexOf(current)+sign+items.length)%items.length]).focus();
}
function menuConfirm(){
 const items=menuItems(),el=items.includes(document.activeElement)?document.activeElement:items[0];
 if(!el)return;
 el.focus();
 if(el.tagName==="SELECT"){
   el.selectedIndex=(el.selectedIndex+1)%el.options.length;el.dispatchEvent(new Event("change"));
 }else el.click();
}
function menuBack(){
 if(scene==="pause"){proceed();return;}
 const id=({lobby:"backLobby",settings:"closeSettings",modes:"backTitle",select:"backModes",maps:onlineRoom.session?"leaveRoom":"backFighters"})[scene];
 if(id)byId(id).click();
}
