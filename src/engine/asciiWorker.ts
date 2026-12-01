import {
  sampleRgbaToAsciiGrid,
  type AsciiWorkerRequest,
  type AsciiWorkerResponse,
} from './asciiEngine';

self.onmessage = (event: MessageEvent<AsciiWorkerRequest>) => {
  const {
    requestId,
    rgbaBuffer,
    srcWidth,
    srcHeight,
    cols,
    rows,
    paletteId,
    profile,
    enhanceDetail,
  } = event.data;

  const rgba = new Uint8ClampedArray(rgbaBuffer);
  const grid = sampleRgbaToAsciiGrid(
    rgba,
    srcWidth,
    srcHeight,
    cols,
    rows,
    paletteId,
    profile,
    { enhanceDetail },
  );

  const response: AsciiWorkerResponse = { requestId, grid };
  const workerScope = self as unknown as {
    postMessage: (message: AsciiWorkerResponse, transfer: Transferable[]) => void;
  };
  workerScope.postMessage(response, [
    grid.luma.buffer,
    grid.r.buffer,
    grid.g.buffer,
    grid.b.buffer,
  ]);
};
