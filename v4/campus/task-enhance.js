(()=>{'use strict';const id=Number(document.body.dataset.id);const tasks={2:'觀察每幅圖時，先說出可見的葉片特徵，再選名稱與證據。完成後比較毛氈苔和捕蟲堇的相似與不同。',3:'固定小球大小，先預測增加接觸點是否較容易黏住，再改變點數比較至少兩次。此為簡化力學模型。',4:'先預測不同刺激間隔的結果，再比較 30 秒和 31 秒；本任務用 30 秒練習判讀邊界，動畫用 20 秒示範。真實反應會隨植株狀態改變。',5:'固定坡度與材質，預測乾面和濕面的結果；再只改變坡度，記錄至少兩次比較。真實表面行為可能不同。'};const box=document.createElement('section');box.className='panel';box.innerHTML='<h2>探究任務：先預測，再操作</h2><p></p><p>完成後，使用下方紀錄說明你的觀察、證據和新問題。</p>';box.querySelector('p').textContent=tasks[id];document.getElementById('prompt').after(box)})();

(() => {
  const topic = {2:'butterwort',3:'sundew',4:'flytrap',5:'pitcher'}[document.body.dataset.id];
  const link = document.createElement('a');
  link.href = 'animations/sim.html?topic=' + topic;
  link.textContent = '做完後，打開動畫慢慢比較 →';
  document.getElementById('log').after(link);
})();
