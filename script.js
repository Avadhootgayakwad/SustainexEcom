

// Load cart count from localStorage

let CartCount=0;

if (localStorage.getItem("cartCount")) {
    CartCount = parseInt(localStorage.getItem("cartCount"));
    document.getElementById("cart-count").textContent = CartCount;
}

document.querySelectorAll(".add-to-cart").forEach(button => {
    button.addEventListener("click", function() {
        CartCount++;
        document.getElementById("cart-count").textContent = cartCount;
        localStorage.setItem("cartCount", CartCount);
        alert(this.getAttribute("data-name") + " added to cart!");
    });
});

document.querySelectorAll(".add-to-cart").forEach(button => {
  button.addEventListener("click",function()
   {
    CartCount++;

    document.getElementById("cart-count").textContent = CartCount;
         alert(this.getAttribute("data-name")+"added to cart!");
   });

});
//simple login function
 
function login(){
    let username =
    document.getElementById("username").value;
    let password = 
    document.getElementById("password").value;

    if(username === " " && password === " ") {
        alert("Login successful!");
        window.location.href ="index.html";
    } else {
        document.getElementById("login-msg").textContent = "invalid username or password!";
    }
}