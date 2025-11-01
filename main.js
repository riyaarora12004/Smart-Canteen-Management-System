const menuBtn = document.getElementById("menu-btn");
const navLinks = document.getElementById("nav-links");
const menuBtnIcon = menuBtn.querySelector("i");
let cart = JSON.parse(localStorage.getItem("cart")) || [];

menuBtn.addEventListener("click", () => {
  navLinks.classList.toggle("open");
  const isOpen = navLinks.classList.contains("open");
  menuBtnIcon.setAttribute("class", isOpen ? "ri-close-line" : "ri-menu-3-line");
});

navLinks.addEventListener("click", () => {
  navLinks.classList.remove("open");
  menuBtnIcon.setAttribute("class", "ri-menu-3-line");
});

const scrollRevealOption = {
  distance: "50px",
  origin: "bottom",
  duration: 1000,
};

ScrollReveal().reveal(".header__container h1", { ...scrollRevealOption });
ScrollReveal().reveal(".header__container p", { ...scrollRevealOption, delay: 500 });
ScrollReveal().reveal(".header__btns", { ...scrollRevealOption, delay: 1000 });
ScrollReveal().reveal(".about__image img", { ...scrollRevealOption, origin: "right" });
ScrollReveal().reveal(".about__content .section__header", { ...scrollRevealOption, delay: 500 });
ScrollReveal().reveal(".about__content > div", { ...scrollRevealOption, delay: 1000 });

// ✅ Smooth Scroll
document.querySelector('a[href="#booktable"]').addEventListener("click", (e) => {
  e.preventDefault();
  document.querySelector("#booktable").scrollIntoView({ behavior: "smooth" });
});

// ✅ Booking Form Submission
document.getElementById("bookingForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const bookingData = {
    first_name: document.getElementById("first_name").value,
    last_name: document.getElementById("last_name").value,
    email: document.getElementById("email").value,
    date: document.getElementById("date").value,
    persons: document.getElementById("persons").value,
  };

  try {
    const res = await fetch("http://localhost:3000/book", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bookingData),
    });

    const data = await res.text();
    alert(data);
    document.getElementById("bookingForm").reset();
  } catch (err) {
    console.error("❌ Error submitting booking:", err);
    alert("Something went wrong. Please try again!");
  }
});
document.querySelectorAll(".add-to-cart").forEach(button => {
  button.addEventListener("click", () => {
    const name = button.getAttribute("data-name");
    const price = parseFloat(button.getAttribute("data-price"));

    // Check if item already exists in cart
    const existing = cart.find(item => item.name === name);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({ name, price, quantity: 1 });
    }

    // Save to localStorage
    localStorage.setItem("cart", JSON.stringify(cart));
    alert(`${name} added to cart! 🛒`);
  });
});
function scrollToMenu() {
  document.getElementById("menu").scrollIntoView({
    behavior: "smooth"
  });
}
