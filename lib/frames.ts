// Draws the film onto a canvas, frame by frame. Only used when a phone refuses to start a video by itself
// (an iPhone in Low Power Mode does), because drawing pictures needs nobody's permission.
type Index = { codec: string; desc: string; w: number; h: number; fps: number; rows: [pos: number, size: number, frame: number, key: number][] };

type Options = { from: number; running: () => boolean; onTime: (t: number) => void; onFail: () => void };

export function drawFilm(canvas: HTMLCanvasElement, film: string, index: string, { from, running, onTime, onFail }: Options) {
  let over = false;
  let raf = 0;
  let decoder: VideoDecoder | null = null;
  let ready: VideoFrame[] = [];
  const stop = () => {
    over = true;
    cancelAnimationFrame(raf);
    ready.forEach((f) => f.close());
    ready = [];
    if (decoder && decoder.state !== "closed") decoder.close();
  };
  const fail = () => {
    if (over) return;
    stop();
    onFail();
  };

  (async () => {
    if (!("VideoDecoder" in window)) return fail();
    const [list, data] = await Promise.all([
      fetch(index).then((r) => (r.ok ? (r.json() as Promise<Index>) : Promise.reject())),
      fetch(film).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject())),
    ]);
    const config: VideoDecoderConfig = {
      codec: list.codec,
      codedWidth: list.w,
      codedHeight: list.h,
      description: Uint8Array.from(atob(list.desc), (c) => c.charCodeAt(0)),
    };
    if (!(await VideoDecoder.isConfigSupported(config)).supported) return fail();
    if (over) return;

    canvas.width = list.w;
    canvas.height = list.h;
    const pen = canvas.getContext("2d")!;
    const { rows, fps } = list;
    const long = rows.length / fps;

    let waiting = 0; // handed over, not drawn back yet
    decoder = new VideoDecoder({
      output: (f) => {
        waiting--;
        if (over) f.close();
        else ready.push(f);
      },
      error: fail,
    });
    decoder.configure(config);

    // Begin at the last whole picture before the moment we want.
    let next = 0;
    rows.forEach((r, i) => {
      if (r[3] && r[2] / fps <= from) next = i;
    });
    let lap = 0;
    let clock = rows[next][2] / fps;
    let last = performance.now();

    const step = () => {
      if (over) return;
      raf = requestAnimationFrame(step);
      const now = performance.now();
      const gone = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (!running() || !decoder || decoder.state !== "configured") return;
      while (ready.length < 4 && waiting < 20) {
        const [pos, size, frame, key] = rows[next];
        decoder.decode(new EncodedVideoChunk({ type: key ? "key" : "delta", timestamp: Math.round((lap * long + frame / fps) * 1e6), data: new Uint8Array(data, pos, size) }));
        waiting++;
        if (++next === rows.length) {
          next = 0;
          lap++;
        }
      }
      if (!ready.length) return; // the clock waits for the pictures, so the words never run ahead
      clock += gone;
      let fresh: VideoFrame | undefined;
      while (ready.length && ready[0].timestamp / 1e6 <= clock) {
        fresh?.close();
        fresh = ready.shift();
      }
      if (fresh) {
        pen.drawImage(fresh, 0, 0);
        fresh.close();
      }
      onTime(clock % long);
    };
    raf = requestAnimationFrame(step);
  })().catch(fail);

  return stop;
}
