
      const registerForm = document.getElementById("registerForm");
      const passwordInput = document.getElementById("password");
      const usernameInput = document.getElementById("username");
      const emailInput = document.getElementById("email");
      const confirmPasswordInput = document.getElementById("confirmPassword");

      function showNotification(message, type = "success") {
        const notification = document.createElement("div");
        notification.style.cssText = `
          position: fixed;
          top: 20px;
          right: 20px;
          padding: 16px 24px;
          background: ${type === "success" ? "#10b981" : "#ef4444"};
          color: white;
          border-radius: 8px;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
          z-index: 10000;
          font-weight: 500;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
          notification.remove();
        }, 3000);
      }

      // Password requirements checker
      passwordInput.addEventListener("input", (e) => {
        const password = e.target.value;

        const lengthReq = document.getElementById("length-req");
        const upperReq = document.getElementById("upper-req");
        const numberReq = document.getElementById("number-req");

        // Check length
        if (password.length >= 8) {
          lengthReq.classList.add("valid");
          lengthReq.innerHTML =
            '<i class="fas fa-check-circle"></i> At least 8 characters';
        } else {
          lengthReq.classList.remove("valid");
          lengthReq.innerHTML =
            '<i class="fas fa-circle"></i> At least 8 characters';
        }

        // Check uppercase
        if (/[A-Z]/.test(password)) {
          upperReq.classList.add("valid");
          upperReq.innerHTML =
            '<i class="fas fa-check-circle"></i> At least one uppercase letter';
        } else {
          upperReq.classList.remove("valid");
          upperReq.innerHTML =
            '<i class="fas fa-circle"></i> At least one uppercase letter';
        }

        // Check number
        if (/[0-9]/.test(password)) {
          numberReq.classList.add("valid");
          numberReq.innerHTML =
            '<i class="fas fa-check-circle"></i> At least one number';
        } else {
          numberReq.classList.remove("valid");
          numberReq.innerHTML =
            '<i class="fas fa-circle"></i> At least one number';
        }
      });

      registerForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const username = usernameInput.value.trim();
        const email = emailInput.value.trim();
        const password = passwordInput.value;
        const confirmPassword = confirmPasswordInput.value;

        // Validation
        if (!username || username.length < 3) {
          showNotification("Username must be at least 3 characters", "error");
          return;
        }

        if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
          showNotification("Please enter a valid email", "error");
          return;
        }

        if (password !== confirmPassword) {
          showNotification("Passwords do not match", "error");
          return;
        }

        if (
          password.length < 8 ||
          !/[A-Z]/.test(password) ||
          !/[0-9]/.test(password)
        ) {
          showNotification("Password does not meet requirements", "error");
          return;
        }

        try {
          const submitBtn = registerForm.querySelector('button[type="submit"]');
          submitBtn.innerHTML =
            '<i class="fas fa-spinner fa-spin"></i> Creating account...';
          submitBtn.disabled = true;

          const response = await fetch("/api/auth/register", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ username, email, password }),
          });

          // Check content-type before parsing JSON
          const contentType = response.headers.get("content-type");
          if (!contentType || !contentType.includes("application/json")) {
            // Server returned non-JSON response (like HTML error page)
            console.error("Server returned non-JSON response:", contentType);
            showNotification(
              "Server error. Please check if the server is running correctly.",
              "error",
            );
            submitBtn.innerHTML =
              '<i class="fas fa-user-plus"></i> Create Account';
            submitBtn.disabled = false;
            return;
          }

          const data = await response.json();

          if (data.success) {

            showNotification(
              "Account created successfully! Redirecting...",
              "success",
            );
            setTimeout(() => {
              window.location.href = "/chat";
            }, 1000);
          } else {
            showNotification(data.message || "Registration failed", "error");
            submitBtn.innerHTML =
              '<i class="fas fa-user-plus"></i> Create Account';
            submitBtn.disabled = false;
          }
        } catch (error) {
          console.error("Registration error:", error);
          showNotification("An error occurred. Please try again.", "error");
          const submitBtn = registerForm.querySelector('button[type="submit"]');
          submitBtn.innerHTML =
            '<i class="fas fa-user-plus"></i> Create Account';
          submitBtn.disabled = false;
        }
      });
    