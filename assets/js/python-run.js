/* 글 설정에 python_run: true 가 있으면 파이썬 코드에 실행 버튼을 단다.
   Pyodide 로 방문자의 브라우저 안에서만 돌고, 실행을 누르기 전에는 아무것도 내려받지 않는다. */
(function() {
  var blocks = document.querySelectorAll('.page__content .language-python');
  if (!blocks.length || !window.Worker) return;

  var source = [
    "import { loadPyodide } from 'https://cdn.jsdelivr.net/pyodide/v0.29.5/full/pyodide.mjs';",
    "const send = (type, text) => postMessage({ type, text });",
    "const ready = loadPyodide({ stdout: (t) => send('out', t), stderr: (t) => send('out', t) });",
    "onmessage = async (event) => {",
    "  try {",
    "    const py = await ready;",
    "    send('start');",
    "    await py.loadPackagesFromImports(event.data, { messageCallback() {}, errorCallback() {} });",
    "    await py.runPythonAsync(event.data, { globals: py.toPy({ __name__: '__main__' }) });",
    "    send('done');",
    "  } catch (error) { send('error', String(error.message || error)); }",
    "};"
  ].join('\n');

  var worker = null;
  var stop = null; // 지금 실행 중인 코드를 멈추는 함수
  function getWorker() {
    if (!worker) worker = new Worker(URL.createObjectURL(new Blob([source], { type: 'text/javascript' })), { type: 'module' });
    return worker;
  }

  Array.prototype.forEach.call(blocks, function(block) {
    var code = block.querySelector('.rouge-code, code');
    if (!code) return;
    code.setAttribute('contenteditable', 'plaintext-only');
    code.setAttribute('role', 'textbox');
    code.setAttribute('aria-multiline', 'true');
    code.setAttribute('aria-label', '고칠 수 있는 파이썬 코드');
    code.spellcheck = false;

    var bar = document.createElement('div');
    bar.className = 'code-run';
    bar.innerHTML = '<button type="button">실행</button><span role="status">코드를 고쳐서 실행할 수 있어요.</span>';
    var output = document.createElement('pre');
    output.className = 'code-run__output';
    output.hidden = true;
    var place = block.closest('.code-copy-wrap') || block;
    place.parentNode.insertBefore(bar, place.nextSibling);
    bar.parentNode.insertBefore(output, bar.nextSibling);
    var button = bar.firstChild;
    var status = bar.lastChild;
    var running = false;
    var length = 0;

    function finish(message) {
      running = false;
      stop = null;
      button.textContent = '실행';
      status.textContent = message;
    }

    function print(text) {
      if (length > 20000) return; // 끝없이 출력하는 코드로 화면이 멈추지 않게 한다
      length += text.length + 1;
      output.hidden = false;
      output.textContent += text + '\n' + (length > 20000 ? '…' : '');
    }

    button.addEventListener('click', function() {
      if (running) { stop(); return; }
      if (stop) stop(); // 한 번에 하나만 실행한다
      running = true;
      length = 0;
      output.textContent = '';
      output.hidden = true;
      button.textContent = '중지';
      status.textContent = '파이썬을 준비하고 있어요. 처음에는 조금 걸려요…';
      stop = function() {
        worker.terminate();
        worker = null;
        finish('중지했어요.');
      };
      var current = getWorker();
      current.onmessage = function(event) {
        var data = event.data;
        if (data.type === 'out') print(data.text);
        else if (data.type === 'start') status.textContent = '실행하고 있어요…';
        else if (data.type === 'done') finish('실행이 끝났어요.');
        else {
          // 안쪽 실행기의 줄은 빼고 오류가 난 곳부터 보여 준다
          print(data.text.replace(/^[\s\S]*?(?=  File "<exec>")/, '').trim());
          finish('오류가 났어요.');
        }
      };
      current.onerror = function() {
        worker = null;
        finish('파이썬을 불러오지 못했어요.');
      };
      current.postMessage(code.textContent);
    });
  });
})();
