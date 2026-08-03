const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();
const config = require('../config/main.config.js');

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve embedded CSS and JS on routes for a single-page app experience
app.get('/', (req, res) => {
  res.redirect('/login');
});

// Helper for sending standard layout
function getHtmlResponse(pageName, bodyContent, scriptContent = '') {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>GramaRise - ${pageName}</title>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet">
      <style>
        :root {
          --bg-primary: #0b0f19;
          --bg-card: #151c2c;
          --accent: #10b981;
          --accent-hover: #059669;
          --text-main: #f3f4f6;
          --text-muted: #9ca3af;
          --border: #243049;
          --error: #ef4444;
          --success: #10b981;
          --warning: #f59e0b;
        }
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }
        body {
          font-family: 'Outfit', sans-serif;
          background-color: var(--bg-primary);
          color: var(--text-main);
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }
        header {
          background-color: var(--bg-card);
          border-bottom: 1px solid var(--border);
          padding: 1rem 2rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .logo {
          font-size: 1.8rem;
          font-weight: 700;
          color: var(--accent);
          text-decoration: none;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        nav {
          display: flex;
          gap: 1.5rem;
          align-items: center;
        }
        nav a {
          color: var(--text-muted);
          text-decoration: none;
          font-weight: 500;
          transition: color 0.2s;
        }
        nav a:hover, nav a.active {
          color: var(--accent);
        }
        .btn {
          background-color: var(--accent);
          color: white;
          padding: 0.6rem 1.2rem;
          border-radius: 0.5rem;
          border: none;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.2s, transform 0.1s;
        }
        .btn:hover {
          background-color: var(--accent-hover);
        }
        .btn:active {
          transform: scale(0.98);
        }
        .btn-outline {
          background-color: transparent;
          border: 1px solid var(--border);
          color: var(--text-main);
        }
        .btn-outline:hover {
          background-color: rgba(255,255,255,0.05);
        }
        main {
          flex: 1;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 2rem;
        }
        .card {
          background-color: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: 1rem;
          padding: 2.5rem;
          width: 100%;
          max-width: 480px;
          box-shadow: 0 10px 25px -5px rgba(0,0,0,0.3);
        }
        h2 {
          font-size: 1.8rem;
          margin-bottom: 1.5rem;
          font-weight: 600;
        }
        .form-group {
          margin-bottom: 1.25rem;
          position: relative;
        }
        label {
          display: block;
          margin-bottom: 0.5rem;
          font-size: 0.9rem;
          color: var(--text-muted);
          font-weight: 500;
        }
        input, select, textarea {
          width: 100%;
          background-color: var(--bg-primary);
          border: 1px solid var(--border);
          color: var(--text-main);
          padding: 0.75rem 1rem;
          border-radius: 0.5rem;
          font-size: 1rem;
          font-family: inherit;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        input:focus, select:focus, textarea:focus {
          outline: none;
          border-color: var(--accent);
          box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.15);
        }
        .error-msg {
          color: var(--error);
          font-size: 0.8rem;
          margin-top: 0.4rem;
          min-height: 1.2rem;
        }
        .toast {
          position: fixed;
          bottom: 2rem;
          right: 2rem;
          background-color: var(--bg-card);
          border-left: 4px solid var(--accent);
          color: var(--text-main);
          padding: 1rem 1.5rem;
          border-radius: 0.5rem;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.4);
          z-index: 1000;
          display: none;
          animation: slideIn 0.3s ease-out;
        }
        .toast.error {
          border-left-color: var(--error);
        }
        .loader {
          border: 3px solid rgba(255,255,255,0.1);
          border-top: 3px solid var(--accent);
          border-radius: 50%;
          width: 24px;
          height: 24px;
          animation: spin 0.8s linear infinite;
          display: inline-block;
          vertical-align: middle;
          margin-right: 0.5rem;
        }
        .hidden {
          display: none !important;
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      </style>
    </head>
    <body>
      ${bodyContent}
      <div id="toast" class="toast">Toast notification message</div>
      <script>
        function showToast(message, isError = false) {
          const toast = document.getElementById('toast');
          toast.textContent = message;
          if (isError) {
            toast.classList.add('error');
          } else {
            toast.classList.remove('error');
          }
          toast.style.display = 'block';
          setTimeout(() => {
            toast.style.display = 'none';
          }, 3000);
        }
        ${scriptContent}
      </script>
    </body>
    </html>
  `;
}

// 1. LOGIN ROUTE
app.get('/login', (req, res) => {
  const body = `
    <main>
      <div class="card" id="login-card">
        <h2 style="text-align: center; color: var(--accent); margin-bottom: 0.5rem;">GramaRise</h2>
        <p style="text-align: center; color: var(--text-muted); margin-bottom: 2rem;">Empowering Indian Rurals</p>
        <form id="login-form" onsubmit="handleLogin(event)">
          <div class="form-group">
            <label for="email">Email Address</label>
            <input type="email" id="email" name="email" placeholder="Enter your email">
            <div id="email-error" class="error-msg"></div>
          </div>
          <div class="form-group">
            <label for="password">Password</label>
            <input type="password" id="password" name="password" placeholder="Enter your password">
            <div id="password-error" class="error-msg"></div>
          </div>
          <button type="submit" id="login-btn" class="btn" style="width: 100%; margin-top: 1rem;">
            <span id="login-loader" class="loader hidden"></span>
            Login
          </button>
        </form>
        <p style="margin-top: 1.5rem; text-align: center; font-size: 0.9rem; color: var(--text-muted);">
          Don't have an account? <a href="/signup" id="go-to-signup" style="color: var(--accent); text-decoration: none; font-weight: 600;">Sign up</a>
        </p>
      </div>
    </main>
  `;
  const script = `
    async function handleLogin(event) {
      event.preventDefault();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;
      const emailErr = document.getElementById('email-error');
      const passwordErr = document.getElementById('password-error');
      
      emailErr.textContent = '';
      passwordErr.textContent = '';
      
      let hasError = false;
      if (!email) {
        emailErr.textContent = 'Please fill out email field.';
        hasError = true;
      }
      if (!password) {
        passwordErr.textContent = 'Please fill out password field.';
        hasError = true;
      }
      if (hasError) return;

      document.getElementById('login-loader').classList.remove('hidden');
      
      // Simulate API call
      setTimeout(() => {
        document.getElementById('login-loader').classList.add('hidden');
        if (email === 'user@example.com' && password === 'Password123!') {
          showToast('Login successful!');
          localStorage.setItem('session', JSON.stringify({ email, fullName: 'Grama User' }));
          setTimeout(() => { window.location.href = '/dashboard'; }, 1000);
        } else {
          showToast('Invalid credentials. Hint: user@example.com / Password123!', true);
          emailErr.textContent = 'Invalid email or password';
        }
      }, 800);
    }
  `;
  res.send(getHtmlResponse('Login', body, script));
});

// 2. SIGNUP ROUTE
app.get('/signup', (req, res) => {
  const body = `
    <main style="align-items: flex-start; padding: 2rem 0;">
      <div class="card" style="max-width: 600px; margin: auto;">
        <h2>Create Account</h2>
        <form id="signup-form" onsubmit="handleSignup(event)">
          <div class="form-group">
            <label for="email">Email Address *</label>
            <input type="text" id="email" placeholder="Enter your email">
            <div id="email-error" class="error-msg"></div>
          </div>
          <div class="form-group">
            <label for="fullName">Full Name *</label>
            <input type="text" id="fullName" placeholder="Enter your full name">
            <div id="fullName-error" class="error-msg"></div>
          </div>
          <div class="form-group">
            <label for="mobileNumber">Mobile Number *</label>
            <input type="text" id="mobileNumber" placeholder="Enter mobile number" maxlength="10">
            <div id="mobile-error" class="error-msg"></div>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="form-group">
              <label for="village">Village</label>
              <input type="text" id="village" placeholder="Village">
            </div>
            <div class="form-group">
              <label for="district">District</label>
              <input type="text" id="district" placeholder="District">
            </div>
          </div>
          <div class="form-group">
            <label for="state">State</label>
            <input type="text" id="state" placeholder="State">
          </div>
          <div class="form-group">
            <label for="password">Password *</label>
            <input type="password" id="password" placeholder="Create a strong password">
            <div id="password-error" class="error-msg"></div>
            <p style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.3rem;">Min 8 chars, 1 uppercase, 1 number, 1 special character.</p>
          </div>
          <button type="submit" id="signup-btn" class="btn" style="width: 100%; margin-top: 1rem;">
            <span id="signup-loader" class="loader hidden"></span>
            Create Account
          </button>
        </form>
        <p style="margin-top: 1.5rem; text-align: center; font-size: 0.9rem; color: var(--text-muted);">
          Already have an account? <a href="/login" id="go-to-login" style="color: var(--accent); text-decoration: none; font-weight: 600;">Login</a>
        </p>
      </div>
    </main>
  `;
  const script = `
    const emailRegex = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
    const mobileRegex = /^[6-9]\\d{9}$/;
    const passwordRegex = /^(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&#])[A-Za-z\\d@$!%*?&#]{8,}$/;

    function handleSignup(event) {
      event.preventDefault();
      const email = document.getElementById('email').value.trim();
      const fullName = document.getElementById('fullName').value.trim();
      const mobileNumber = document.getElementById('mobileNumber').value.trim();
      const password = document.getElementById('password').value;
      
      let isValid = true;
      
      // Clear errors
      ['email', 'fullName', 'mobile', 'password'].forEach(id => {
        document.getElementById(id + '-error').textContent = '';
      });
      
      if (!email) {
        document.getElementById('email-error').textContent = 'Please fill out email field.';
        isValid = false;
      } else if (!emailRegex.test(email)) {
        document.getElementById('email-error').textContent = 'Please enter a valid email address.';
        isValid = false;
      }
      
      if (!fullName) {
        document.getElementById('fullName-error').textContent = 'Please fill out full name.';
        isValid = false;
      }
      
      if (!mobileNumber) {
        document.getElementById('mobile-error').textContent = 'Please fill out mobile number.';
        isValid = false;
      } else if (!mobileRegex.test(mobileNumber)) {
        document.getElementById('mobile-error').textContent = 'Please enter a valid 10-digit mobile number starting with 6-9.';
        isValid = false;
      }
      
      if (!password) {
        document.getElementById('password-error').textContent = 'Please fill out password.';
        isValid = false;
      } else if (!passwordRegex.test(password)) {
        document.getElementById('password-error').textContent = 'Weak Password. Must be 8+ chars with uppercase, number, and special char.';
        isValid = false;
      }
      
      if (!isValid) {
        showToast('Validation failed. Please correct form errors.', true);
        return;
      }

      document.getElementById('signup-loader').classList.remove('hidden');
      setTimeout(() => {
        document.getElementById('signup-loader').classList.add('hidden');
        showToast('Account created successfully! Redirecting...');
        setTimeout(() => { window.location.href = '/login'; }, 1000);
      }, 1000);
    }
  `;
  res.send(getHtmlResponse('Signup', body, script));
});

// 3. DASHBOARD ROUTE (Core App View with side navigation)
app.get('/dashboard', (req, res) => {
  const body = `
    <header>
      <a href="/dashboard" class="logo">GramaRise Portal</a>
      <nav>
        <span style="color: var(--accent); font-weight: 600;" id="user-display">Grama User</span>
        <button onclick="logout()" class="btn btn-outline" id="logout-btn">Logout</button>
      </nav>
    </header>
    <div style="display: flex; flex: 1;">
      <!-- Side Navigation Drawer -->
      <aside style="width: 250px; background-color: var(--bg-card); border-right: 1px solid var(--border); padding: 1.5rem; display: flex; flex-direction: column; gap: 0.8rem;">
        <h3 style="font-size: 0.8rem; text-transform: uppercase; color: var(--text-muted); margin-bottom: 0.5rem; letter-spacing: 0.05em;">Modules</h3>
        <a href="#" onclick="showSection('overview')" id="nav-overview" class="active" style="text-decoration: none; color: var(--text-main); font-weight: 500; display: block; padding: 0.5rem; border-radius: 0.25rem;">🌾 Dashboard Home</a>
        <a href="#" onclick="showSection('marketplace')" id="nav-marketplace" style="text-decoration: none; color: var(--text-muted); display: block; padding: 0.5rem;">🛒 Marketplace</a>
        <a href="#" onclick="showSection('weather')" id="nav-weather" style="text-decoration: none; color: var(--text-muted); display: block; padding: 0.5rem;">☀️ Weather Alert</a>
        <a href="#" onclick="showSection('livestock')" id="nav-livestock" style="text-decoration: none; color: var(--text-muted); display: block; padding: 0.5rem;">🐄 Livestock Care</a>
        <a href="#" onclick="showSection('cropexpense')" id="nav-cropexpense" style="text-decoration: none; color: var(--text-muted); display: block; padding: 0.5rem;">💰 Crop Expense</a>
        <a href="#" onclick="showSection('calendar')" id="nav-calendar" style="text-decoration: none; color: var(--text-muted); display: block; padding: 0.5rem;">📅 Farm Calendar</a>
        <a href="#" onclick="showSection('community')" id="nav-community" style="text-decoration: none; color: var(--text-muted); display: block; padding: 0.5rem;">💬 Community Forum</a>
        <a href="#" onclick="showSection('emergency')" id="nav-emergency" style="text-decoration: none; color: var(--text-muted); display: block; padding: 0.5rem;">🚨 Emergency Support</a>
      </aside>

      <!-- Main Body Sections -->
      <main style="flex: 1; align-items: flex-start; justify-content: flex-start; padding: 2rem; display: block; overflow-y: auto;">
        
        <!-- SECTION: OVERVIEW -->
        <section id="section-overview">
          <h2 id="welcome-message">Welcome to your Farm Dashboard</h2>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1.5rem; margin-top: 1.5rem;">
            <div class="card" style="max-width: 100%; padding: 1.5rem; border-left: 4px solid var(--accent);">
              <h4>Active Listings</h4>
              <p style="font-size: 2rem; font-weight: 700; margin-top: 0.5rem;" id="count-listings">12</p>
            </div>
            <div class="card" style="max-width: 100%; padding: 1.5rem; border-left: 4px solid var(--warning);">
              <h4>Weather Alert</h4>
              <p style="font-size: 1.1rem; margin-top: 0.5rem; color: var(--warning);">High Rainfall Expected</p>
            </div>
            <div class="card" style="max-width: 100%; padding: 1.5rem; border-left: 4px solid #3b82f6;">
              <h4>Expense This Month</h4>
              <p style="font-size: 2rem; font-weight: 700; margin-top: 0.5rem;">₹ 8,450</p>
            </div>
          </div>

          <!-- Dynamic Elements Validation UI Section -->
          <div style="margin-top: 3rem; background: var(--bg-card); padding: 1.5rem; border-radius: 0.5rem; border: 1px solid var(--border);">
            <h3>System Utilities & Interactive Components</h3>
            <div style="display: flex; gap: 1rem; margin-top: 1rem; flex-wrap: wrap;">
              <button class="btn" onclick="triggerAlert()" id="btn-trigger-alert">Trigger Alert</button>
              <button class="btn btn-outline" onclick="triggerToast()" id="btn-trigger-toast">Trigger Toast</button>
              <button class="btn btn-outline" onclick="openModal()" id="btn-open-modal">Open Modal</button>
              <button class="btn btn-outline" onclick="showLoader()" id="btn-show-loader">Show Loader</button>
              <div style="position: relative; display: inline-block;">
                <button class="btn btn-outline" id="btn-tooltip" onmouseover="toggleTooltip(true)" onmouseout="toggleTooltip(false)">Tooltip Hover</button>
                <div id="tooltip-text" style="position: absolute; bottom: 125%; left: 50%; transform: translateX(-50%); background: black; color: white; padding: 0.5rem; border-radius: 0.25rem; font-size: 0.8rem; display: none; z-index: 100; width: 120px; text-align: center;">Tooltip content!</div>
              </div>
            </div>
            <div id="loader-demo" style="margin-top: 1rem; display: none;">
              <span class="loader"></span> Loading dynamic elements...
            </div>
          </div>
        </section>

        <!-- SECTION: MARKETPLACE -->
        <section id="section-marketplace" class="hidden">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
            <h2>🛒 Marketplace Listings</h2>
            <div>
              <button class="btn" onclick="openMarketplaceForm('job')" id="btn-create-job-nav">Create Job Request</button>
              <button class="btn" onclick="openMarketplaceForm('product')" id="btn-create-product-nav" style="background-color: #3b82f6;">Sell Product</button>
            </div>
          </div>
          
          <div style="display: flex; gap: 1rem; margin-bottom: 1rem;">
            <input type="text" id="marketplace-search" placeholder="Search products or jobs..." oninput="filterMarketplaceTable()" style="max-width: 300px;">
            <select id="marketplace-filter" onchange="filterMarketplaceTable()" style="max-width: 150px;">
              <option value="all">All Items</option>
              <option value="job">Jobs Only</option>
              <option value="product">Products Only</option>
            </select>
          </div>

          <table style="width: 100%; border-collapse: collapse; margin-top: 1rem; background-color: var(--bg-card); border-radius: 0.5rem; overflow: hidden;" id="marketplace-table">
            <thead>
              <tr style="background-color: var(--border); text-align: left;">
                <th style="padding: 1rem;">ID</th>
                <th style="padding: 1rem;">Type</th>
                <th style="padding: 1rem;">Name/Title</th>
                <th style="padding: 1rem;">Details / Wage</th>
                <th style="padding: 1rem;">Contact</th>
              </tr>
            </thead>
            <tbody id="marketplace-tbody">
              <!-- Dynamically populated -->
            </tbody>
          </table>

          <div style="display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 1rem;" id="marketplace-pagination">
            <button class="btn btn-outline" id="marketplace-prev" onclick="changeMarketplacePage(-1)" disabled>Previous</button>
            <span id="marketplace-page-num" style="align-self: center; color: var(--text-muted);">Page 1 of 1</span>
            <button class="btn btn-outline" id="marketplace-next" onclick="changeMarketplacePage(1)" disabled>Next</button>
          </div>

          <!-- CREATE JOB FORM -->
          <div class="card hidden" id="card-create-job" style="max-width: 100%; margin-top: 2rem; border-top: 4px solid var(--accent);">
            <h3>Create Job Request</h3>
            <form id="job-form" onsubmit="submitJobForm(event)" style="margin-top: 1rem;">
              <div class="form-group">
                <label for="jobTitle">Job Title *</label>
                <input type="text" id="jobTitle" required>
              </div>
              <div class="form-group">
                <label for="jobDesc">Description</label>
                <textarea id="jobDesc" rows="3"></textarea>
              </div>
              <div class="form-group">
                <label for="jobWage">Daily Wage (INR) *</label>
                <input type="number" id="jobWage" required>
              </div>
              <div class="form-group">
                <label for="jobPhone">Contact Phone *</label>
                <input type="text" id="jobPhone" placeholder="10 digit phone number" required>
                <div id="job-phone-error" class="error-msg"></div>
              </div>
              <button type="submit" class="btn">Post Job Request</button>
              <button type="button" class="btn btn-outline" onclick="closeMarketplaceForms()">Cancel</button>
            </form>
          </div>

          <!-- CREATE PRODUCT FORM -->
          <div class="card hidden" id="card-create-product" style="max-width: 100%; margin-top: 2rem; border-top: 4px solid #3b82f6;">
            <h3>List Product for Sale</h3>
            <form id="product-form" onsubmit="submitProductForm(event)" style="margin-top: 1rem;">
              <div class="form-group">
                <label for="prodName">Product Name *</label>
                <input type="text" id="prodName" required>
              </div>
              <div class="form-group">
                <label for="prodCategory">Category</label>
                <select id="prodCategory">
                  <option value="seeds">Seeds</option>
                  <option value="fertilizers">Fertilizers</option>
                  <option value="equipment">Equipment</option>
                  <option value="produce">Organic Produce</option>
                </select>
              </div>
              <div class="form-group">
                <label for="prodPrice">Price (INR) *</label>
                <input type="number" id="prodPrice" required>
              </div>
              <div class="form-group" style="display: flex; gap: 0.5rem; align-items: center;">
                <input type="checkbox" id="prodInStock" style="width: auto;" checked>
                <label for="prodInStock" style="margin-bottom: 0;">Currently In Stock</label>
              </div>
              <button type="submit" class="btn" style="background-color: #3b82f6;">List Product</button>
              <button type="button" class="btn btn-outline" onclick="closeMarketplaceForms()">Cancel</button>
            </form>
          </div>
        </section>

        <!-- SECTION: WEATHER -->
        <section id="section-weather" class="hidden">
          <h2>☀️ Dynamic Weather Updates</h2>
          <div class="card" style="max-width: 500px; margin-top: 1.5rem;">
            <h3>Weather Alert Form</h3>
            <form id="weather-alert-form" onsubmit="submitWeatherAlert(event)" style="margin-top: 1rem;">
              <div class="form-group">
                <label for="alertRegion">Region / District *</label>
                <input type="text" id="alertRegion" required>
              </div>
              <div class="form-group">
                <label for="alertSeverity">Alert Severity</label>
                <select id="alertSeverity">
                  <option value="low">Low - General Info</option>
                  <option value="medium">Medium - Be Alert</option>
                  <option value="high">High - Immediate Action Needed</option>
                </select>
              </div>
              <div class="form-group">
                <label for="alertMessage">Alert Details *</label>
                <textarea id="alertMessage" rows="3" required></textarea>
              </div>
              <button type="submit" class="btn">Broadcast Alert</button>
            </form>
          </div>
        </section>

        <!-- SECTION: LIVESTOCK -->
        <section id="section-livestock" class="hidden">
          <h2>🐄 Livestock Care Monitor</h2>
          <div class="card" style="max-width: 500px; margin-top: 1.5rem;">
            <h3>Add Livestock Log</h3>
            <form id="livestock-form" onsubmit="submitLivestockLog(event)" style="margin-top: 1rem;">
              <div class="form-group">
                <label for="animalName">Animal Name / Tag ID *</label>
                <input type="text" id="animalName" required>
              </div>
              <div class="form-group">
                <label for="animalBreed">Breed / Type</label>
                <select id="animalBreed">
                  <option value="cow">Cow (Gir, Sahiwal)</option>
                  <option value="buffalo">Buffalo (Murrah)</option>
                  <option value="goat">Goat (Jamunapari)</option>
                  <option value="poultry">Poultry</option>
                </select>
              </div>
              <div class="form-group">
                <label for="animalAge">Age (in months)</label>
                <input type="number" id="animalAge" min="0" required>
              </div>
              <button type="submit" class="btn">Add Care Record</button>
            </form>
          </div>
        </section>

        <!-- SECTION: CROP EXPENSE -->
        <section id="section-cropexpense" class="hidden">
          <h2>💰 Crop Expense Tracker</h2>
          <div class="card" style="max-width: 500px; margin-top: 1.5rem;">
            <h3>Log Expense</h3>
            <form id="expense-form" onsubmit="submitExpenseLog(event)" style="margin-top: 1rem;">
              <div class="form-group">
                <label for="cropName">Crop Name *</label>
                <input type="text" id="cropName" placeholder="e.g. Rice, Wheat" required>
              </div>
              <div class="form-group">
                <label for="expenseCategory">Category</label>
                <select id="expenseCategory">
                  <option value="seeds">Seeds</option>
                  <option value="fertilizer">Fertilizers & Pesticides</option>
                  <option value="labor">Labor</option>
                  <option value="machinery">Machinery & Rent</option>
                </select>
              </div>
              <div class="form-group">
                <label for="expenseAmount">Amount (INR) *</label>
                <input type="number" id="expenseAmount" min="1" required>
              </div>
              <div class="form-group">
                <label for="expenseDate">Date *</label>
                <input type="date" id="expenseDate" required>
                <div id="expense-date-error" class="error-msg"></div>
              </div>
              <button type="submit" class="btn">Save Expense</button>
            </form>
          </div>
        </section>

        <!-- SECTION: CALENDAR -->
        <section id="section-calendar" class="hidden">
          <h2>📅 Farm Task Calendar</h2>
          <div class="card" style="max-width: 500px; margin-top: 1.5rem;">
            <h3>Schedule Farm Task</h3>
            <form id="calendar-form" onsubmit="submitCalendarTask(event)" style="margin-top: 1rem;">
              <div class="form-group">
                <label for="taskName">Task Description *</label>
                <input type="text" id="taskName" placeholder="e.g. Sowing seeds, Irrigation" required>
              </div>
              <div class="form-group">
                <label for="taskDate">Target Date *</label>
                <input type="date" id="taskDate" required>
              </div>
              <div class="form-group">
                <label for="taskPriority">Priority</label>
                <select id="taskPriority">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <button type="submit" class="btn">Add Task</button>
            </form>
          </div>
        </section>

        <!-- SECTION: COMMUNITY -->
        <section id="section-community" class="hidden">
          <h2>💬 Community Discussion Forum</h2>
          <div class="card" style="max-width: 500px; margin-top: 1.5rem;">
            <h3>Create Post</h3>
            <form id="post-form" onsubmit="submitPost(event)" style="margin-top: 1rem;">
              <div class="form-group">
                <label for="postTitle">Post Title *</label>
                <input type="text" id="postTitle" required>
              </div>
              <div class="form-group">
                <label for="postCategory">Category</label>
                <select id="postCategory">
                  <option value="general">General Agriculture</option>
                  <option value="organic">Organic Farming</option>
                  <option value="pest">Pest Management</option>
                </select>
              </div>
              <div class="form-group">
                <label for="postContent">Content *</label>
                <textarea id="postContent" rows="4" required></textarea>
              </div>
              <button type="submit" class="btn">Publish Post</button>
            </form>
          </div>
        </section>

        <!-- SECTION: EMERGENCY -->
        <section id="section-emergency" class="hidden">
          <h2>🚨 Emergency Support Directory</h2>
          <div class="card" style="max-width: 100%; margin-top: 1.5rem; border-left: 4px solid var(--error);">
            <h4 style="color: var(--error);">Urgent Helpline Contacts</h4>
            <div style="margin-top: 1rem; display: flex; flex-direction: column; gap: 0.5rem;">
              <p>📞 Kisan Call Centre: <strong>1800-180-1551</strong></p>
              <p>📞 Veterinary Emergency Service: <strong>1962</strong></p>
              <p>📞 Agrarian Crisis Helpline: <strong>1091</strong></p>
            </div>
          </div>
        </section>

      </main>
    </div>

    <!-- MODAL POPUP -->
    <div id="modal-popup" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.6); z-index: 2000; display: none; align-items: center; justify-content: center;">
      <div class="card" style="max-width: 400px; text-align: center;">
        <h3 id="modal-title">System Alert</h3>
        <p id="modal-body-text" style="margin: 1rem 0; color: var(--text-muted);">This is a premium React Modal popup dialog.</p>
        <button class="btn" onclick="closeModal()" id="btn-close-modal">Close</button>
      </div>
    </div>
  `;
  const script = `
    // Redirect if no session exists
    if (!localStorage.getItem('session')) {
      window.location.href = '/login';
    }

    const initialData = [
      { id: 1, type: 'job', name: 'Wheat Harvesting Team', details: '₹ 450/day', contact: '9876543210' },
      { id: 2, type: 'product', name: 'High-yield Tomato Seeds', details: '₹ 250/pack', contact: '8765432109' },
      { id: 3, type: 'job', name: 'Drip Irrigation Installer', details: '₹ 600/day', contact: '7654321098' },
      { id: 4, type: 'product', name: 'Bio-Fertilizer (Neem)', details: '₹ 150/kg', contact: '9123456789' },
      { id: 5, type: 'product', name: 'Organic Cow Manure', details: '₹ 80/bag', contact: '9988776655' }
    ];
    let marketplaceData = [...initialData];

    function logout() {
      localStorage.removeItem('session');
      showToast('Logging out...');
      setTimeout(() => { window.location.href = '/login'; }, 1000);
    }

    function showSection(sectionId) {
      // Manage Active state
      const sections = ['overview', 'marketplace', 'weather', 'livestock', 'cropexpense', 'calendar', 'community', 'emergency'];
      sections.forEach(s => {
        const sec = document.getElementById('section-' + s);
        if (sec) {
          if (s === sectionId) {
            sec.classList.remove('hidden');
          } else {
            sec.classList.add('hidden');
          }
        }
        
        const nav = document.getElementById('nav-' + s);
        if (nav) {
          if (s === sectionId) {
            nav.classList.add('active');
            nav.style.color = 'var(--accent)';
          } else {
            nav.classList.remove('active');
            nav.style.color = 'var(--text-muted)';
          }
        }
      });
      if (sectionId === 'marketplace') {
        renderMarketplaceTable();
      }
    }

    // Modal, Toast, Alert utilities
    function triggerAlert() {
      alert('Alert triggered from portal!');
    }
    function triggerToast() {
      showToast('System toast activated!');
    }
    function openModal() {
      document.getElementById('modal-popup').style.display = 'flex';
    }
    function closeModal() {
      document.getElementById('modal-popup').style.display = 'none';
    }
    function showLoader() {
      const loader = document.getElementById('loader-demo');
      loader.style.display = 'block';
      setTimeout(() => { loader.style.display = 'none'; }, 2000);
    }
    function toggleTooltip(show) {
      document.getElementById('tooltip-text').style.display = show ? 'block' : 'none';
    }

    // Marketplace logic
    let marketplacePage = 1;
    const itemsPerPage = 3;

    function renderMarketplaceTable() {
      const tbody = document.getElementById('marketplace-tbody');
      tbody.innerHTML = '';
      
      const search = document.getElementById('marketplace-search').value.toLowerCase();
      const filter = document.getElementById('marketplace-filter').value;
      
      const filtered = marketplaceData.filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(search) || item.details.toLowerCase().includes(search);
        const matchesFilter = filter === 'all' || item.type === filter;
        return matchesSearch && matchesFilter;
      });

      document.getElementById('count-listings').textContent = marketplaceData.length;

      const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;
      if (marketplacePage > totalPages) marketplacePage = totalPages;

      const startIndex = (marketplacePage - 1) * itemsPerPage;
      const paginated = filtered.slice(startIndex, startIndex + itemsPerPage);

      if (paginated.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="padding: 1.5rem; text-align: center; color: var(--text-muted);">No items found.</td></tr>';
      } else {
        paginated.forEach(item => {
          tbody.innerHTML += \`
            <tr style="border-bottom: 1px solid var(--border);">
              <td style="padding: 1rem;">\${item.id}</td>
              <td style="padding: 1rem;"><span style="background: \${item.type === 'job' ? '#10b98133' : '#3b82f633'}; color: \${item.type === 'job' ? 'var(--accent)' : '#60a5fa'}; padding: 0.2rem 0.5rem; border-radius: 0.25rem; font-size: 0.8rem; font-weight: 600;">\${item.type.toUpperCase()}</span></td>
              <td style="padding: 1rem;">\${item.name}</td>
              <td style="padding: 1rem;">\${item.details}</td>
              <td style="padding: 1rem;">\${item.contact}</td>
            </tr>
          \`;
        });
      }

      document.getElementById('marketplace-page-num').textContent = \`Page \${marketplacePage} of \${totalPages}\`;
      document.getElementById('marketplace-prev').disabled = marketplacePage === 1;
      document.getElementById('marketplace-next').disabled = marketplacePage === totalPages;
    }

    function filterMarketplaceTable() {
      marketplacePage = 1;
      renderMarketplaceTable();
    }

    function changeMarketplacePage(direction) {
      marketplacePage += direction;
      renderMarketplaceTable();
    }

    function openMarketplaceForm(type) {
      closeMarketplaceForms();
      if (type === 'job') {
        document.getElementById('card-create-job').classList.remove('hidden');
      } else {
        document.getElementById('card-create-product').classList.remove('hidden');
      }
    }

    function closeMarketplaceForms() {
      document.getElementById('card-create-job').classList.add('hidden');
      document.getElementById('card-create-product').classList.add('hidden');
    }

    function submitJobForm(event) {
      event.preventDefault();
      const title = document.getElementById('jobTitle').value.trim();
      const desc = document.getElementById('jobDesc').value.trim();
      const wage = document.getElementById('jobWage').value;
      const phone = document.getElementById('jobPhone').value.trim();
      const phoneErr = document.getElementById('job-phone-error');
      
      phoneErr.textContent = '';
      if (!/^[6-9]\\d{9}$/.test(phone)) {
        phoneErr.textContent = 'Please enter a valid 10-digit mobile number.';
        return;
      }

      marketplaceData.push({
        id: marketplaceData.length + 1,
        type: 'job',
        name: title,
        details: '₹ ' + wage + '/day',
        contact: phone
      });
      showToast('Job posted successfully!');
      closeMarketplaceForms();
      renderMarketplaceTable();
    }

    function submitProductForm(event) {
      event.preventDefault();
      const name = document.getElementById('prodName').value.trim();
      const price = document.getElementById('prodPrice').value;
      const instock = document.getElementById('prodInStock').checked;

      marketplaceData.push({
        id: marketplaceData.length + 1,
        type: 'product',
        name: name,
        details: '₹ ' + price + (instock ? '' : ' (Out of Stock)'),
        contact: '9999988888'
      });
      showToast('Product listed successfully!');
      closeMarketplaceForms();
      renderMarketplaceTable();
    }

    // Forms from other modules
    function submitWeatherAlert(event) {
      event.preventDefault();
      showToast('Weather alert broadcasted!');
      document.getElementById('weather-alert-form').reset();
    }

    function submitLivestockLog(event) {
      event.preventDefault();
      showToast('Livestock care record added!');
      document.getElementById('livestock-form').reset();
    }

    function submitExpenseLog(event) {
      event.preventDefault();
      const date = document.getElementById('expenseDate').value;
      const dateErr = document.getElementById('expense-date-error');
      dateErr.textContent = '';
      
      // Simple date check: must not be empty
      if (!date) {
        dateErr.textContent = 'Date validation failed. Please specify date.';
        return;
      }

      showToast('Expense record saved!');
      document.getElementById('expense-form').reset();
    }

    function submitCalendarTask(event) {
      event.preventDefault();
      showToast('Task scheduled successfully!');
      document.getElementById('calendar-form').reset();
    }

    function submitPost(event) {
      event.preventDefault();
      showToast('Post published to forum!');
      document.getElementById('post-form').reset();
    }
  `;
  res.send(getHtmlResponse('Dashboard', body, script));
});

// Run server
if (require.main === module) {
  const PORT = config.mockServerPort;
  app.listen(PORT, () => {
    console.log(`Mock app server running at http://localhost:${PORT}`);
  });
}

module.exports = app;
