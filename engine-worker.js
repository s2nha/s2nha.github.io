// Generate the immutable optical map and probability samples off the UI thread.
// Each transfer owns its bytes. Live particle positions stay in the main instance.
self.onmessage = ({ data: { module, count, previewCount } }) => {
  const { exports: wasm } = new WebAssembly.Instance(module, {
    env: { abort() { throw new Error("Invalid sampling state"); } },
  });
  function send(key, ptr, length) {
    const data = new Float32Array(wasm.memory.buffer, ptr, length).slice();
    self.postMessage({ key, data }, [data.buffer]);
  }
  wasm.trace();
  send("lens", wasm.optics(), 769 * 209);
  wasm.hydrogen(previewCount, 4);
  send("preview", wasm.points(), previewCount * 4);
  for (const state of [2, 0, 1, 3, 4, 5]) {
    wasm.hydrogen(count, state);
    send(state, wasm.points(), count * 4);
  }
  self.close();
};
