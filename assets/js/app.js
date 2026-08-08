/** MAE Time client-side interactions. No command or timer state leaves this page. */
(function initializeTimeSite() {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const wait = (milliseconds) => new Promise((resolve) => window.setTimeout(resolve, milliseconds));
  const escapeHtml = (value) => {
    const element = document.createElement("div");
    element.textContent = value;
    return element.innerHTML;
  };

  function initializeTheme() {
    const root = document.documentElement;
    const themes = ["system", "dark", "light"];
    const button = document.querySelector("[data-theme-toggle]");
    const label = document.querySelector("[data-theme-label]");
    const stored = localStorage.getItem("mae-theme");
    const updateColor = () => document.querySelector('meta[name="theme-color"]')?.setAttribute("content", getComputedStyle(root).getPropertyValue("--bg").trim());
    const setTheme = (theme) => {
      root.dataset.theme = theme;
      if (label) label.textContent = theme[0].toUpperCase() + theme.slice(1);
      button?.setAttribute("aria-label", "Theme: " + theme + ". Change theme");
      updateColor();
    };
    setTheme(themes.includes(stored) ? stored : "system");
    button?.addEventListener("click", () => {
      const next = themes[(themes.indexOf(root.dataset.theme || "system") + 1) % themes.length];
      localStorage.setItem("mae-theme", next);
      setTheme(next);
    });
  }

  function initializeNavigation() {
    const header = document.querySelector("[data-header]");
    const sync = () => header?.classList.toggle("is-scrolled", scrollY > 16);
    sync();
    addEventListener("scroll", sync, { passive: true });
    if (reduceMotion.matches || !matchMedia("(pointer: fine)").matches) return;
    document.querySelectorAll(".magnetic").forEach((element) => {
      element.addEventListener("pointermove", (event) => {
        const box = element.getBoundingClientRect();
        const x = Math.max(-.5, Math.min(.5, (event.clientX - box.left) / box.width - .5)) * 10;
        const y = Math.max(-.5, Math.min(.5, (event.clientY - box.top) / box.height - .5)) * 8;
        element.style.transform = "translate3d(" + x + "px, " + y + "px, 0)";
      });
      element.addEventListener("pointerleave", () => { element.style.transform = ""; });
    });
  }

  function initializePointerEffects() {
    if (reduceMotion.matches || !matchMedia("(pointer: fine)").matches) return;
    const light = document.querySelector(".cursor-light");
    let x = 0;
    let y = 0;
    let frame = 0;
    const draw = () => {
      light.style.left = x + "px";
      light.style.top = y + "px";
      document.documentElement.style.setProperty("--parallax-x", (x - innerWidth / 2) * .012 + "px");
      document.documentElement.style.setProperty("--parallax-y", (y - innerHeight / 2) * .012 + "px");
      frame = 0;
    };
    addEventListener("pointermove", (event) => {
      x = event.clientX;
      y = event.clientY;
      light?.classList.add("is-visible");
      if (!frame) frame = requestAnimationFrame(draw);
    }, { passive: true });
    document.addEventListener("mouseleave", () => light?.classList.remove("is-visible"));
  }

  function initializeParticles() {
    const canvas = document.querySelector("#particle-canvas");
    if (!canvas || reduceMotion.matches) return;
    const context = canvas.getContext("2d", { alpha: true });
    if (!context) return;
    const particles = [];
    const mouse = { x: -1000, y: -1000 };
    const count = matchMedia("(max-width: 800px)").matches ? 20 : 48;
    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = !document.hidden;
    const create = () => ({ x: Math.random() * width, y: Math.random() * height, vx: (Math.random() - .5) * .18, vy: (Math.random() - .5) * .18, size: Math.random() * 1.1 + .4 });
    const resize = () => {
      const ratio = Math.min(devicePixelRatio || 1, 1.5);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      while (particles.length < count) particles.push(create());
    };
    const paint = () => {
      if (!visible) { frame = 0; return; }
      context.clearRect(0, 0, width, height);
      particles.forEach((particle, index) => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        if (particle.x < -5 || particle.x > width + 5) particle.vx *= -1;
        if (particle.y < -5 || particle.y > height + 5) particle.vy *= -1;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        context.fillStyle = "rgba(185, 201, 229, .38)";
        context.fill();
        for (let second = index + 1; second < particles.length; second += 1) {
          const neighbor = particles[second];
          const distance = Math.hypot(particle.x - neighbor.x, particle.y - neighbor.y);
          if (distance < 105) {
            context.beginPath();
            context.moveTo(particle.x, particle.y);
            context.lineTo(neighbor.x, neighbor.y);
            context.strokeStyle = "rgba(185, 201, 229, " + (.09 * (1 - distance / 105)).toFixed(3) + ")";
            context.lineWidth = .5;
            context.stroke();
          }
        }
        const cursorDistance = Math.hypot(particle.x - mouse.x, particle.y - mouse.y);
        if (cursorDistance < 130) {
          context.beginPath();
          context.moveTo(particle.x, particle.y);
          context.lineTo(mouse.x, mouse.y);
          context.strokeStyle = "rgba(185, 201, 229, " + (.2 * (1 - cursorDistance / 130)).toFixed(3) + ")";
          context.stroke();
        }
      });
      frame = requestAnimationFrame(paint);
    };
    new ResizeObserver(resize).observe(canvas);
    addEventListener("pointermove", (event) => { mouse.x = event.clientX; mouse.y = event.clientY; }, { passive: true });
    document.addEventListener("visibilitychange", () => { visible = !document.hidden; if (visible && !frame) frame = requestAnimationFrame(paint); });
    resize();
    frame = requestAnimationFrame(paint);
  }

  function initializeReveals() {
    const targets = document.querySelectorAll(".reveal, .reveal-card, .reveal-text");
    if (reduceMotion.matches) {
      targets.forEach((target) => target.classList.add("is-revealed"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      });
    }, { threshold: .12, rootMargin: "0px 0px -6%" });
    targets.forEach((target) => observer.observe(target));
  }

  function initializeCopyButtons() {
    document.querySelectorAll("[data-copy]").forEach((button) => {
      button.addEventListener("click", async () => {
        const label = button.querySelector("[data-copy-label]");
        try {
          if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(button.dataset.copy || "");
          else {
            const fallback = document.createElement("textarea");
            fallback.value = button.dataset.copy || "";
            document.body.append(fallback);
            fallback.select();
            document.execCommand("copy");
            fallback.remove();
          }
          button.classList.add("is-copied");
          if (label) label.textContent = "Copied";
        } catch {
          if (label) label.textContent = "Select";
        }
        setTimeout(() => {
          button.classList.remove("is-copied");
          if (label) label.textContent = "Copy";
        }, 1800);
      });
    });
  }

  function initializeCommandReference() {
    const commands = [
      ["mae timers", "LIST", "Print every active timer with its remaining time."],
      ["mae timer <duration> [name]", "START", "Start a named timer. Duration can appear first or last: 10m laundry or laundry 10m."],
      ["mae cancel <name>", "CANCEL", "Surgically stop one timer by its name. stop, remove, and delete also work."],
      ["mae pomodoro start", "FOCUS", "Begin a 25-minute focus cycle."],
      ["mae pomodoro skip", "SKIP", "Advance from focus to a break, or from a break to the next focus cycle."],
      ["mae pomodoro stop", "STOP", "Stop the active Pomodoro cycle."],
      ["mae stopwatch start", "START", "Start the persistent stopwatch."],
      ["mae stopwatch stop", "STOP", "Stop the stopwatch without clearing elapsed time."],
      ["mae stopwatch lap", "LAP", "Record a lap on the active stopwatch."],
      ["mae stopwatch reset", "RESET", "Clear the stopwatch and its laps."],
      ["mae calendar <month> <year>", "VIEW", "Print a minimalist monthly calendar. Month names, numbers, and years all work."],
      ["mae island", "TOGGLE", "Launch or hide the optional Dynamic Island."],
      ["mae time close", "CLOSE", "Terminate the Time daemon and close the Dynamic Island."],
    ];
    const library = document.querySelector("[data-command-library]");
    if (!library) return;
    library.innerHTML = commands.map((item) =>
      '<article class="command-card"><button type="button" aria-expanded="false"><code>' + item[0] + '</code><span class="command-shortcut">' + item[1] + '</span></button><p class="command-description"><span>' + item[2] + "</span></p></article>"
    ).join("");
    library.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      const card = button.closest(".command-card");
      const open = !card.classList.contains("is-open");
      library.querySelectorAll(".command-card").forEach((item) => {
        item.classList.remove("is-open");
        item.querySelector("button").setAttribute("aria-expanded", "false");
      });
      card.classList.toggle("is-open", open);
      button.setAttribute("aria-expanded", String(open));
    });
  }

  function initializeHeroTerminal() {
    const command = document.querySelector("[data-hero-command]");
    const output = document.querySelector("[data-hero-output]");
    if (!command || !output || reduceMotion.matches) return;
    const scenes = [
      ["mae timer 25m deep work", ["Timer started.", "Deep work · 25:00", '<span class="playing">Running quietly in the background.</span>']],
      ["mae pomodoro start", ["Focus / cycle 01", '<span class="playing">25:00</span>', "Use mae pomodoro skip when the moment changes."]],
    ];
    const type = async (text) => {
      command.textContent = "";
      for (const character of text) {
        command.textContent += character;
        await wait(30);
      }
    };
    (async () => {
      let index = 0;
      while (document.body.contains(command)) {
        const scene = scenes[index];
        output.innerHTML = "";
        await type(scene[0]);
        await wait(420);
        for (const line of scene[1]) {
          const paragraph = document.createElement("p");
          paragraph.innerHTML = line;
          output.append(paragraph);
          await wait(210);
        }
        await wait(2500);
        index = (index + 1) % scenes.length;
      }
    })();
  }

  function initializeTimerVisual() {
    const value = document.querySelector("[data-timer-value]");
    if (!value || reduceMotion.matches) return;
    let seconds = 25 * 60;
    setInterval(() => {
      seconds = seconds <= 1 ? 25 * 60 : seconds - 1;
      const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
      const remainder = String(seconds % 60).padStart(2, "0");
      value.textContent = minutes + ":" + remainder;
    }, 1000);
  }

  function initializePlayground() {
    const output = document.querySelector("[data-playground-output]");
    const form = document.querySelector("[data-playground-form]");
    const input = document.querySelector("[data-playground-input]");
    if (!output || !form || !input) return;
    const append = (content, className) => {
      const line = document.createElement("p");
      line.className = className || "";
      line.innerHTML = content;
      output.append(line);
      output.scrollTop = output.scrollHeight;
    };
    const response = (raw) => {
      const request = raw.toLowerCase().trim().replace(/^mae\s+(time\s+)?/, "");
      if (request === "help") return ["MAE Time", "timers | timer | cancel | pomodoro | stopwatch", "calendar | island | time close"];
      if (request.startsWith("timer ")) return ['<span class="success">Timer started.</span>', "Deep work · 25:00", "Running quietly in the background."];
      if (request === "timers") return ["Active timers", '<span class="success">25:00</span>  Deep work', "10:00  Laundry"];
      if (request.startsWith("cancel ") || request.startsWith("stop ")) return ['<span class="success">Timer cancelled.</span>'];
      if (request === "pomodoro start") return ['<span class="success">Focus / cycle 01 started.</span>', "25:00 · use pomodoro skip or pomodoro stop."];
      if (request === "pomodoro skip") return ['<span class="success">Short break started.</span>', "05:00"];
      if (request === "pomodoro stop") return ['<span class="success">Pomodoro stopped.</span>'];
      if (request.startsWith("stopwatch")) return ['<span class="success">Stopwatch ' + escapeHtml(request.slice(10) || "started") + ".</span>"];
      if (request.startsWith("calendar")) return ["August 2026", "Su Mo Tu We Th Fr Sa", "                  01", "02 03 04 05 06 07 08"];
      if (request === "island") return ['<span class="success">Dynamic Island launched.</span>', "Run mae island again to hide it."];
      if (request === "close" || request === "time close") return ['<span class="success">Time daemon shut down successfully.</span>', "Dynamic Island closed."];
      return ["Command not found: " + escapeHtml(raw), "Try <kbd>mae help</kbd>, <kbd>mae timer 25m deep work</kbd>, <kbd>mae timers</kbd>, or <kbd>mae island</kbd>."];
    };
    const execute = async (value) => {
      const command = value.trim();
      if (!command) return;
      append("&gt; " + escapeHtml(command));
      input.value = "";
      input.disabled = true;
      await wait(reduceMotion.matches ? 0 : 220);
      response(command).forEach((line) => append(line, "response"));
      input.disabled = false;
      input.focus();
    };
    form.addEventListener("submit", (event) => { event.preventDefault(); execute(input.value); });
    document.querySelectorAll("[data-prompt]").forEach((button) => button.addEventListener("click", () => { input.value = button.dataset.prompt || ""; input.focus(); }));
  }

  initializeTheme();
  initializeNavigation();
  initializePointerEffects();
  initializeParticles();
  initializeReveals();
  initializeCopyButtons();
  initializeCommandReference();
  initializeHeroTerminal();
  initializeTimerVisual();
  initializePlayground();
  const loader = document.querySelector(".page-loader");
  const dismiss = () => setTimeout(() => loader?.classList.add("is-done"), 350);
  if (document.readyState === "complete") dismiss();
  else addEventListener("load", dismiss, { once: true });
})();
