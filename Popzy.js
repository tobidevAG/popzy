const $ = document.querySelector.bind(document);
const $$ = document.querySelectorAll.bind(document);

Popzy.elements = [];

function Popzy(options = {}) {
  this.opt = Object.assign(
    {
      destroyOnClose: true,
      closeMethods: ["button", "overlay", "escape"],
      cssClass: [],
      footer: false,
      onOpen: null,
      onClose: null,
    },
    options
  );

  this.template = document.querySelector(`#${this.opt.templateId}`);
  this._footerContent = null;
  this._footerButtons = [];
  this._modalFooter = null;
  this._backdrop = null;

  this._allowButtonClose = this.opt.closeMethods.includes("button");
  this._allowOverlayClose = this.opt.closeMethods.includes("overlay");
  this._allowEscapeClose = this.opt.closeMethods.includes("escape");

  this._handleEscapeKey = this._handleEscapeKey.bind(this);
}

// ---------------- BUILD ----------------
Popzy.prototype._build = function () {
  const content = this.template.content.cloneNode(true);

  // Backdrop
  this._backdrop = document.createElement("div");
  this._backdrop.className = "popzy__backdrop";

  // Container
  const container = document.createElement("div");
  container.className = "popzy__container";

  this.opt.cssClass.forEach((className) => {
    if (typeof className === "string") {
      container.classList.add(className);
    }
  });

  // Close button
  if (this._allowButtonClose) {
    const closeBtn = this._createButton("&times;", "popzy__close", () =>
      this.close()
    );
    container.append(closeBtn);
  }

  // Content
  const modalContent = document.createElement("div");
  modalContent.className = "popzy__content";
  modalContent.append(content);
  container.append(modalContent);

  // Footer
  if (this.opt.footer) {
    this._modalFooter = document.createElement("div");
    this._modalFooter.className = "popzy__footer";
    this._renderFooterContent();
    this._renderFooterButtons();
    container.append(this._modalFooter);
  }

  this._backdrop.append(container);
  document.body.append(this._backdrop);
};

// ---------------- FOOTER ----------------
Popzy.prototype.setFooterContent = function (html) {
  this._footerContent = html;
  this._renderFooterContent();
};

Popzy.prototype.addFooterButton = function (title, cssClass, callback) {
  const button = this._createButton(title, cssClass, callback);
  this._footerButtons.push(button);
  this._renderFooterButtons();
};

Popzy.prototype._renderFooterContent = function () {
  if (this._modalFooter && this._footerContent) {
    this._modalFooter.innerHTML = this._footerContent;
  }
};

Popzy.prototype._renderFooterButtons = function () {
  if (this._modalFooter) {
    this._footerButtons.forEach((button) => {
      this._modalFooter.append(button);
    });
  }
};

// ---------------- BUTTON ----------------
Popzy.prototype._createButton = function (title, cssClass, callback) {
  const button = document.createElement("button");
  button.className = cssClass;
  button.innerHTML = title;
  if (typeof callback === "function") {
    button.addEventListener("click", callback);
  }
  return button;
};

// ---------------- OPEN ----------------
Popzy.prototype.open = function () {
  Popzy.elements.push(this);

  if (!this._backdrop) {
    this._build();
  }

  setTimeout(() => {
    this._backdrop.classList.add("popzy--show");
  }, 0);

  document.body.classList.add("popzy--no-scroll");
  document.body.style.paddingRight = this._getScrollbarWidth() + "px";

  if (this._allowOverlayClose) {
    this._backdrop.addEventListener("click", (e) => {
      if (e.target === this._backdrop) this.close();
    });
  }

  if (this._allowEscapeClose) {
    document.addEventListener("keydown", this._handleEscapeKey);
  }

  if (typeof this.opt.onOpen === "function") this.opt.onOpen();

  return this._backdrop;
};

// ---------------- CLOSE ----------------
Popzy.prototype._handleEscapeKey = function (e) {
  const lastModal = Popzy.elements[Popzy.elements.length - 1];
  if (e.key === "Escape" && this === lastModal) {
    this.close();
  }
};

Popzy.prototype._onTransitionEnd = function (callback) {
  this._backdrop.ontransitionend = (e) => {
    if (e.propertyName !== "transform") return;
    if (typeof callback === "function") callback();
  };
};

Popzy.prototype.close = function (destroy = this.opt.destroyOnClose) {
  Popzy.elements.pop();

  this._backdrop.classList.remove("popzy--show");

  if (this._allowEscapeClose) {
    document.removeEventListener("keydown", this._handleEscapeKey);
  }

  this._onTransitionEnd(() => {
    if (destroy) {
      this._backdrop.remove();
      this._backdrop = null;
    }

    if (!Popzy.elements.length) {
      document.body.classList.remove("popzy--no-scroll");
      document.body.style.paddingRight = "";
    }

    if (typeof this.opt.onClose === "function") this.opt.onClose();
  });
};

// ---------------- DESTROY ----------------
Popzy.prototype.destroy = function () {
  this.close(true);
};

// ---------------- UTILS ----------------
Popzy.prototype._getScrollbarWidth = function () {
  if (this._scrollbarWidth) return this._scrollbarWidth;

  const div = document.createElement("div");
  div.style.overflowY = "scroll";
  div.style.width = "50px";
  div.style.height = "50px";
  div.style.visibility = "hidden";
  document.body.append(div);
  this._scrollbarWidth = div.offsetWidth - div.clientWidth;
  div.remove();
  return this._scrollbarWidth;
};

// ---------------- EXAMPLES ----------------
const modal1 = new Popzy({
  templateId: "modal-1",
  destroyOnClose: false,
  onOpen: () => {
    console.log("Modal 1 opened!");
  },
});

$("#open-modal-1").onclick = () => {
  modal1.open();
};

const modal2 = new Popzy({
  templateId: "modal-2",
  cssClass: ["class1", "class2", "classN"],
});

$("#open-modal-2").onclick = () => {
  modal2.open();
};

const modal3 = new Popzy({
  templateId: "modal-3",
  closeMethods: ["escape"],
  footer: true,
});

modal3.addFooterButton(
  "Danger",
  "popzy__btn popzy__btn--danger popzy__btn--pull-left",
  () => alert("Danger clicked!")
);

modal3.addFooterButton("Cancel", "popzy__btn", () => {
  modal3.close();
});

modal3.addFooterButton(
  "<span>Agree</span>",
  "popzy__btn popzy__btn--primary",
  () => {
    modal3.close();
  }
);

$("#open-modal-3").onclick = () => {
  modal3.open();
};
