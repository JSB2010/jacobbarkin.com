import { clamp, mixed, smooth } from "./draw";
import { menu, setRide } from "./line";
import { draw, sceneHeight, zoom, type View } from "./scenery";
import { airport, branches, calls, home, mainLine, sectionOf, type Branch, type Stop } from "./stops";
import { travelers } from "./travelers";
import { begin, busy, enter, go, haul, settle, step, who } from "./trip";

interface Parts {
  canvas: HTMLCanvasElement;
  clouds: HTMLElement;
  dusk: HTMLElement;
  sign: HTMLElement;
  stop: Stop;
  /** Put a stop's name on the sign, or take the sign down. */
  point: (stop: Stop | null) => void;
  /** Someone clicked a landmark. */
  board: (stop: Stop) => void;
}
export type Conductor = ReturnType<typeof conduct>;

const forks = Object.keys(branches) as Branch[];
const last = mainLine[mainLine.length - 1];
// Seconds to notice a caption and read it at 238 words a minute, the average
// for adults. People read while we're moving, too.
const reading = ({ text = "" }: Stop) => .6 + text.split(" ").length / (238 / 60);
// Longer rides are quicker per mile, so the tour never feels stuck between stops.
const cruise = (distance: number) => 2.5 * (distance / 1500) ** .36;
let parked: number | undefined; // Where we were when a tool page took the stage away.

/** Runs the trip for one visit, across every page that shows the stage. */
export function conduct({ canvas, clouds, dusk, sign, stop, point, board }: Parts) {
  const c = canvas.getContext("2d")!;
  const { fontFamily } = getComputedStyle(document.body);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  // The page that's open, the page we're going to, and another stop we're visiting
  // meanwhile: on the homepage's tour, or because someone dragged us there.
  let here = stop, bound = stop, look: Stop | null = null, steered = false;
  const trip = begin(parked ?? stop.x);
  let anchor = 0;
  let touring: Stop | null = null; // The tour's next stop, while we're getting ready to leave for it.
  // Where the menu shows us: between these two sections, from the moment a link is clicked.
  const column = (stop: Stop) => mainLine.indexOf(sectionOf(stop));
  const mark = { at: column(stop), from: 0, start: 0, riding: false };
  let playing = !reduce.matches, wait = 0, held = false;
  let halted = false; // Paused since the last trip began.
  // The first caption is on the page before we are.
  let told = home, read = .6, halfway = 0;
  let intro = reduce.matches ? 1 : 0, time = 8, width = 0, onScreen = true;
  // In pixels: the canvas, the part of it that will show, the part that shows while its frame slides, and how far down the words reach.
  let page = { width: 0, height: 0, scene: 0, shown: 0, words: 0 };
  let scale = 0, head = 0, floor = 0, drift = 0; // The sky is still this far from its place under the words.
  let dark = document.documentElement.classList.contains("dark");
  let raf = 0, then = 0, returnTimer = 0;
  // The index can be dragged through its categories without adding them to the homepage tour.
  const lineOf = (stop: Stop) => stop.path === "/my-work" ? "my-work" : stop.branch;
  const taken = { writing: stop.branch === "writing", "my-work": lineOf(stop) === "my-work" };
  const on = { writing: Number(taken.writing), "my-work": Number(taken["my-work"]) };
  let drag: { id: number; from: number; last: number; x: number; to: number; origin: Stop; on: Stop | null; pace: number; at: number; moved: boolean } | null = null;
  let hover: Stop | null = null, hiding = 0;
  const lit = { x: 0, t: 0 };
  let said: number | null = null; // How long ago Hagen said hello.

  const atHome = () => here.path === "/";
  // The title sits to the left on inner pages, so we stop on the right, with room for the chairlift.
  const seat = () => Math.min(width * (here === airport || canvas.clientWidth < 700 || look && !atHome() ? .5 : atHome() ? .46 : here.title ? .66 : .56), width - 240);
  // Long trips are quicker per mile, and none of them keep anyone waiting.
  const direct = (to: Stop) => 1 + Math.abs(to.x - trip.x) / 11000;
  const fork = (to: Stop) => to.branch ?? forks.find(name => taken[name]);
  const near = (at: number) => calls(lineOf(bound)).reduce((a, b) => Math.abs(b.x - at) < Math.abs(a.x - at) ? b : a);

  function tell(stop: Stop) {
    told = stop;
    read = 0;
    setRide({ told });
  }
  function depart(to: Stop) {
    bound = to;
    look = null;
    steered = halted = false;
    touring = null;
    wait = 0;
    halfway = Math.abs(to.x - trip.x) / 2;
    Object.assign(mark, { from: mark.at, start: trip.x, riding: true });
    show(null);
    name(); // It may be up for a stop someone dragged to.
    setRide({ bound, look, roomy: false });
    go(trip, to.x, direct(to), fork(to));
    run();
  }
  /** Ride to another stop without leaving the page. */
  function visit(to: Stop, seconds: number) {
    halted = mark.riding = false;
    touring = null;
    toward(to);
    go(trip, to.x, seconds, fork(to));
    run();
  }
  function toward(to: Stop) {
    look = to.x === here.x ? null : to;
    wait = 0;
    halfway = Math.abs(to.x - trip.x) / 2;
    setRide({ look });
    name();
  }

  // The sign names whatever is under the pointer, or the stop someone dragged to.
  // The homepage has a caption for that.
  const name = () => point(hover ?? (atHome() ? null : look));
  function show(found: Stop | null) {
    clearTimeout(hiding);
    hiding = 0;
    if (found === hover) return;
    hover = found;
    if (found && found.x !== lit.x) Object.assign(lit, { x: found.x, t: 0 });
    if (found) canvas.dataset.over = ""; else delete canvas.dataset.over;
    name();
    run();
  }
  // Leave time to reach the sign, or to come back after slipping off the edge.
  const hide = () => { hiding ||= window.setTimeout(() => show(null), 420); };
  const keep = () => { clearTimeout(hiding); hiding = 0; };

  // The canvas is as tall as the homepage's scene on every page, so changing pages
  // only slides its frame. Everything that flies stays below the title and the button.
  function measure() {
    const scene = canvas.parentElement!, top = scene.getBoundingClientRect().top, title = scene.querySelector("h1");
    const button = scene.querySelector("button")!.getBoundingClientRect().bottom - top;
    // Where they'll be once they have slid into place.
    const words = Math.max(title ? title.offsetTop + title.offsetHeight : 0, button);
    if (page.words) drift += page.words - words;
    page = {
      width: canvas.clientWidth, height: canvas.clientHeight, shown: scene.clientHeight, words,
      scene: Math.max(parseFloat(getComputedStyle(scene).getPropertyValue("--scene")) || scene.clientHeight,
        clouds.offsetTop + clouds.offsetHeight + parseFloat(getComputedStyle(clouds).marginBottom)),
    };
  }
  function fit(ease: number) {
    const want = zoom(page.width, page.scene - page.words), before = width;
    scale = scale ? scale + (want - scale) * ease : want;
    drift -= drift * ease;
    width = page.width / scale;
    head = page.height / scale - sceneHeight;
    floor = (page.height - page.shown + page.words + drift) / scale - head;
    anchor = before ? anchor * width / before : seat();
    return Math.abs(want - scale) > .002 || Math.abs(drift) > .5;
  }

  function paint() {
    if (!onScreen || !width) return;
    const sharp = canvas.width / width;
    c.setTransform(sharp, 0, 0, sharp, 0, head * sharp);
    c.clearRect(0, -head, width, sceneHeight + head);
    // The land below the rails is the page, so match --background.
    const { x } = trip, view: View = {
      width, anchor, x, time, intro, dark, lit, head, floor,
      on: { writing: smooth(on.writing, 0, 1), "my-work": smooth(on["my-work"], 0, 1) },
      page: dark ? "#0c1520" : "#ffffff", font: fontFamily,
    };
    draw(c, view, back => travelers(c, view, trip, back, said ?? undefined));
    clouds.style.transform = `translate3d(${-((x * .07 + time * 5) % 900)}px, ${drift}px, 0)`;
    dusk.style.opacity = String(smooth(x, 13600, 16800));
    const named = hover ?? look, half = sign.offsetWidth / 2 + 10;
    if (named) {
      sign.style.left = clamp((anchor + named.x - x) * canvas.clientWidth / width, half, canvas.clientWidth - half) + "px";
      // Leave the details along each roofline visible below the category link.
      sign.style.bottom = named.branch === "my-work"
        ? Math.min(page.shown - 72, Math.max(page.shown / 2, 306 * scale)) + "px"
        : "";
    }
  }

  function frame(now: number) {
    const dt = clamp((now - then) / 1000, 0, .05), ease = reduce.matches ? 1 : dt;
    then = now;
    if (playing) time += dt;
    intro = Math.min(intro + dt / (atHome() ? 1.4 : 1.1), 1);
    const fitting = fit(Math.min(ease * 6, 1));
    anchor += (seat() - anchor) * Math.min(ease * 5, 1);
    trip.sight = Math.max(anchor, width - anchor);
    // The first time, we run in from the edge of the screen as the land comes up.
    if (entering && intro < .5 && !trip.going) enter(trip, anchor + 70);
    else entering = false;
    const left = () => Math.abs((look ?? bound).x - trip.x) > .3;
    // Pausing on the way leaves us there. A trip picked while it's paused skips the ride.
    const stuck = halted && !reduce.matches && (busy(trip) || left());
    const skip = reduce.matches || !playing && !stuck;
    if (drag?.moved) {
      haul(trip, drag.to, Math.max(dt, .004), fork(bound));
      step(trip, dt);
    } else if (skip) {
      touring = null; // Or the tour would keep waiting for a ride that's gone.
      if (busy(trip) || left()) settle(trip, (look ?? bound).x);
    } else if (!stuck) {
      step(trip, dt);
    }
    const { x } = trip, still = !trip.moving;
    if (!still) wait = 0;
    if (touring && !still) {
      toward(touring);
      touring = null;
      steered = false;
    }
    // Under the menu, we cover the same part of the way as we do up here.
    const goal = column(bound), far = Math.abs(bound.x - mark.start);
    if (still && !trip.going) mark.riding = false;
    mark.at = mark.riding ? mixed(mark.from, goal, far ? clamp(1 - Math.abs(bound.x - x) / far) : 1) : goal;

    // Throw the switch when leaving for a stop on a branch. Once we're on one, we
    // stay there until it's back on the main line.
    let switching = false;
    for (const fork of forks) {
      const [from, to] = branches[fork];
      taken[fork] = lineOf(bound) === fork || taken[fork] && x > from && x < to;
      const by = Number(taken[fork]) - on[fork];
      const step = skip ? 1 : dt / .5;
      on[fork] += clamp(by, -step, step);
      switching ||= by !== 0;
    }
    const glow = (hover && lit.x === hover.x ? 1 : 0) - lit.t;
    lit.t += clamp(glow, -ease / .16, ease / .16);

    // The caption changes halfway there, as the next landmark comes into view.
    const aim = look ?? bound;
    if (atHome() && !held && !drag?.moved && aim !== told && aim.text && Math.abs(aim.x - x) <= halfway) tell(aim);
    if (onScreen && !held && !hover && said === null) {
      read += dt;
      if (still && intro === 1 && !trip.late) wait += dt;
    }
    // Out along the main line, then straight home from the last stop. We get on before it's time to go.
    const to = mainLine[(mainLine.indexOf(aim) + 1) % mainLine.length], ride = cruise(Math.abs(to.x - x));
    if (atHome() && bound === here && playing && still && (touring || !trip.going) && !drag?.moved && !skip) {
      const due = Math.max((steered ? 9 : 2.4) - wait, reading(told) - ride / 2 - read);
      if (due < 2.6 && !touring) {
        touring = to;
        go(trip, to.x, ride, undefined, due);
      }
      trip.cue = due;
    } else if (look && !atHome() && wait > 7) {
      visit(here, direct(here));
    }
    parked = x;
    paint();
    menu.last = { trip, at: mark.at, riding: mark.riding };
    menu.draw?.();
    if (said !== null && (said += dt) > 2.6) said = null;
    const riding = !stuck && busy(trip) && (onScreen || !touring);
    const moving = riding || said !== null || fitting || drag?.moved || switching || glow || intro < 1 || Math.abs(seat() - anchor) > .5;
    raf = moving || (playing && onScreen) ? requestAnimationFrame(frame) : 0;
    // A landmark reached by dragging while paused is a still picture. Wait for the
    // return trip without drawing identical frames for the full seven seconds.
    if (!raf && onScreen && !stuck && look && !atHome() && !hover) {
      returnTimer = window.setTimeout(() => {
        returnTimer = 0;
        if (onScreen && !drag && !hover) visit(here, direct(here));
      }, (7 - wait) * 1000);
    }
  }
  function run() {
    if (raf || !page.width) return;
    if (returnTimer) { clearTimeout(returnTimer); returnTimer = 0; }
    then = performance.now();
    raf = requestAnimationFrame(frame);
  }
  const resize = new ResizeObserver(() => {
    if (!canvas.clientHeight) return; // Hidden in print and high contrast.
    const resized = canvas.clientWidth !== page.width || canvas.clientHeight !== page.height;
    measure();
    if (resized) {
      const density = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(page.width * density);
      canvas.height = Math.round(page.height * density);
      drift = 0;
      fit(1);
      paint();
    }
    run();
  });
  // A late font or someone's own text settings can wrap the title. Only watch the current one.
  const watch = () => {
    resize.disconnect();
    resize.observe(canvas);
    resize.observe(canvas.parentElement!);
    const title = canvas.parentElement!.querySelector("h1");
    if (title) resize.observe(title);
  };
  watch();
  const visible = new IntersectionObserver(entries => {
    onScreen = entries[entries.length - 1].isIntersecting;
    if (onScreen) { paint(); run(); }
  }, {
    // The sticky header covers the last part of the scene as it scrolls out of view.
    rootMargin: window.innerHeight > 384 ? "-68px 0px 0px" : "0px",
  });
  visible.observe(canvas);

  // Landmarks are easier to stay on than to hit.
  const covers = (stop: Stop, at: number, up: number, slack: number) =>
    Math.abs(stop.x - at) < 270 + slack && up > -30 - slack && up < 290 + slack;
  const spot = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect(), unit = width / canvas.clientWidth;
    return [trip.x + (event.clientX - box.left) * unit - anchor, 520 + head - (event.clientY - box.top) * unit];
  };
  const hagen = (event: PointerEvent) => {
    const [at, up] = spot(event), { dog } = who(trip);
    return !trip.moving && !dog.inside && Math.abs(dog.x + 4 * trip.dogFace - at) < 32 && up > dog.up - 8 && up < dog.up + 62;
  };
  const under = (event: PointerEvent) => {
    const [at, up] = spot(event);
    if (hover && covers(hover, at, up, 50)) return hover;
    return calls(lineOf(bound)).find(stop => stop.x !== here.x && (stop !== airport || trip.x < home.x) && covers(stop, at, up, 0)) ?? null;
  };
  const down = (event: PointerEvent) => {
    if (event.button || !event.isPrimary) return;
    const found = hagen(event) ? null : under(event);
    drag = { id: event.pointerId, from: event.clientX, last: event.clientX, x: trip.x, to: trip.x, origin: near(trip.x), on: found, pace: 0, at: event.timeStamp, moved: false };
    if (found) show(found);
  };
  const move = (event: PointerEvent) => {
    if (!drag || drag.id !== event.pointerId) {
      if (event.pointerType !== "mouse") return;
      const found = under(event);
      canvas.toggleAttribute("data-pet", hagen(event));
      if (found) show(found); else if (hover) hide();
      return;
    }
    if (!drag.moved) {
      if (Math.abs(drag.from - event.clientX) < 8) return;
      drag.moved = true;
      drag.last = event.clientX;
      drag.x = drag.to = trip.x;
      touring = null;
      mark.riding = false;
      canvas.setPointerCapture(event.pointerId);
      canvas.dataset.dragging = "";
      show(null);
      setRide({ dragging: true, roomy: true });
    }
    // The land stays under the finger, and pulls back past either end of the line.
    drag.x += (drag.last - event.clientX) * width / canvas.clientWidth;
    drag.last = event.clientX;
    const over = drag.x < airport.x ? drag.x - airport.x : Math.max(drag.x - last.x, 0);
    const to = drag.x - over + over * 220 / (400 + .55 * Math.abs(over));
    drag.pace = drag.pace * .6 + (to - drag.to) / Math.max(event.timeStamp - drag.at, 8) * 1000 * .4;
    drag.at = event.timeStamp;
    drag.to = to;
    run();
  };
  const up = (event: PointerEvent) => {
    if (!drag || drag.id !== event.pointerId) return;
    const { moved, pace, origin, on: pressed, at, to: x } = drag, cancelled = event.type === "pointercancel";
    drag = null;
    delete canvas.dataset.dragging;
    setRide({ dragging: false });
    if (!moved && !cancelled && hagen(event)) {
      said = reduce.matches ? .8 : 0;
      return run();
    }
    if (!moved) {
      const to = cancelled ? null : under(event);
      if (event.pointerType !== "mouse") show(null);
      if (to && to === pressed) board(to); // The land may have moved on under a finger that's still down.
      return;
    }
    // A swipe always reaches the next stop, and a harder one goes further.
    trip.v = cancelled || event.timeStamp - at > 90 ? 0 : clamp(pace, -2500, 2500);
    const thrown = x + trip.v * .35, list = calls(lineOf(bound));
    let to = near(thrown);
    if (cancelled) to = origin;
    else if (to.x === origin.x && Math.abs(thrown - origin.x) > 90) {
      to = list[list.findIndex(stop => stop.x === origin.x) + Math.sign(thrown - origin.x)] ?? origin;
    }
    steered = true;
    visit(to, 1 + Math.abs(to.x - x) / 6000);
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("pointerleave", hide);
  sign.addEventListener("pointerenter", keep);
  sign.addEventListener("pointerleave", hide);

  const calmed = () => { play(!reduce.matches); };
  reduce.addEventListener("change", calmed);
  function play(now: boolean) {
    playing = now;
    halted = !now;
    setRide({ playing });
    run();
  }
  setRide({ playing, bound, look: null });
  let entering = !reduce.matches && trip.x === stop.x;
  if (entering) enter(trip, 3000); // Out of sight until the first frame knows how wide the page is.
  if (trip.x !== stop.x) depart(stop);

  return {
    play,
    /** Keep the caption still while someone is about to use its link. */
    hold(now: boolean) { held = now; },
    depart(to: Stop) {
      if (to !== bound || look) depart(to);
    },
    arrive(at: Stop) {
      here = at;
      held = false; // A caption that's gone can't let go.
      if (atHome()) tell(home);
      if (width) measure();
      watch();
      if (at !== bound) depart(at);
      run();
    },
    /** Skip the zoom to the new page's size. */
    cut() {
      if (!width) return;
      drift = 0;
      fit(1);
    },
    light(now: boolean) {
      dark = now;
      paint();
    },
    stop() {
      cancelAnimationFrame(raf);
      clearTimeout(returnTimer);
      clearTimeout(hiding);
      menu.last = undefined;
      setRide({ bound: null, look: null, told: null, dragging: false, roomy: false });
      resize.disconnect();
      visible.disconnect();
      reduce.removeEventListener("change", calmed);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("pointerleave", hide);
      sign.removeEventListener("pointerenter", keep);
      sign.removeEventListener("pointerleave", hide);
    },
  };
}
