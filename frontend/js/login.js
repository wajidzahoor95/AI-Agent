
      const loginForm = document.getElementById('loginForm');

      function showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.style.cssText = `
          position: fixed;
          top: 20px;
          right: 20px;
          padding: 16px 24px;
          background: ${type === 'success' ? '#10b981' : '#ef4444'};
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

      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        if (!email || !password) {
          showNotification('Please fill in all fields', 'error');
          return;
        }

        try {
          const submitBtn = loginForm.querySelector('button[type="submit"]');
          submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing in...';
          submitBtn.disabled = true;

          const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
          });

          const data = await response.json();

          if (data.success) {

            showNotification('Login successful! Redirecting...', 'success');
            setTimeout(() => {
              window.location.href = '/chat';
            }, 1000);
          } else {
            showNotification(data.message || 'Login failed', 'error');
            submitBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Sign In';
            submitBtn.disabled = false;
          }
        } catch (error) {
          console.error('Login error:', error);
          showNotification('An error occurred. Please try again.', 'error');
          const submitBtn = loginForm.querySelector('button[type="submit"]');
          submitBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Sign In';
          submitBtn.disabled = false;
        }
      });
    