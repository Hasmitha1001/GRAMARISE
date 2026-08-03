const fs = require('fs');
const path = require('path');
const logger = require('./logger');

class RouteAnalyzer {
  static analyzeRoutes() {
    logger.info('Analyzing React Native Navigation routes in AppNavigator.tsx...');
    const navigatorPath = path.join(__dirname, '../gramarise/src/navigation/AppNavigator.tsx');
    const screensDir = path.join(__dirname, '../gramarise/src/screens');
    
    const discovered = {
      routes: [],
      forms: {}
    };

    try {
      if (fs.existsSync(navigatorPath)) {
        const content = fs.readFileSync(navigatorPath, 'utf8');
        // Simple regex to find stack screens
        const screenRegex = /<Stack\.Screen\s+name="([^"]+)"\s+component={([^}]+)}/g;
        let match;
        while ((match = screenRegex.exec(content)) !== null) {
          discovered.routes.push({
            name: match[1],
            component: match[2]
          });
        }
        logger.info(`Discovered ${discovered.routes.length} navigation routes in AppNavigator.`);
      } else {
        logger.warn('AppNavigator.tsx not found, using default fallback route definitions.');
        discovered.routes = [
          { name: 'Login', component: 'LoginScreen' },
          { name: 'Signup', component: 'SignupScreen' },
          { name: 'Dashboard', component: 'DashboardScreen' },
          { name: 'CreateJob', component: 'CreateJobScreen' },
          { name: 'CreateProduct', component: 'CreateProductScreen' },
          { name: 'Weather', component: 'WeatherScreen' },
          { name: 'LivestockCare', component: 'LivestockCareScreen' },
          { name: 'CropExpense', component: 'CropExpenseScreen' },
          { name: 'FarmCalendar', component: 'FarmCalendarScreen' }
        ];
      }

      // Automatically inspect form files to discover validation parameters
      this.discoverSignupRules(discovered, screensDir);
      this.discoverLoginRules(discovered, screensDir);
      
      // Save output
      const dataDir = path.join(__dirname, '../data');
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      fs.writeFileSync(
        path.join(dataDir, 'discovered_routes.json'),
        JSON.stringify(discovered, null, 2),
        'utf8'
      );
      logger.info('Discovered routes and validation rules saved to data/discovered_routes.json');
      return discovered;
    } catch (err) {
      logger.error(`Error during route analysis: ${err.message}`);
      return null;
    }
  }

  static discoverSignupRules(discovered, screensDir) {
    const signupPath = path.join(screensDir, 'auth/SignupScreen.tsx');
    if (!fs.existsSync(signupPath)) {
      // Fallback defaults if file missing
      discovered.forms['Signup'] = {
        fields: ['email', 'fullName', 'mobileNumber', 'village', 'district', 'state', 'password'],
        rules: {
          email: { required: true, format: 'email' },
          fullName: { required: true, minLength: 2 },
          mobileNumber: { required: true, format: 'phone', length: 10 },
          password: { required: true, format: 'complex', minLength: 8 }
        }
      };
      return;
    }

    const content = fs.readFileSync(signupPath, 'utf8');
    const fields = [];
    
    // Parse formData state keys
    const formStateMatch = /formData,\s*setFormData\]\s*=\s*useState\({([\s\S]*?)}\)/.exec(content);
    if (formStateMatch) {
      const keysText = formStateMatch[1];
      const keyRegex = /(\w+):\s*'/g;
      let m;
      while ((m = keyRegex.exec(keysText)) !== null) {
        fields.push(m[1]);
      }
    }

    // Extract validation rules based on regexes in the file
    const rules = {};
    if (content.includes('validateEmail')) {
      rules['email'] = { required: true, format: 'email' };
    }
    if (content.includes('validateMobile')) {
      rules['mobileNumber'] = { required: true, format: 'phone', length: 10 };
    }
    if (content.includes('validatePassword')) {
      rules['password'] = { required: true, format: 'complex', minLength: 8 };
    }
    rules['fullName'] = { required: true };

    discovered.forms['Signup'] = {
      fields: fields.length ? fields : ['email', 'fullName', 'mobileNumber', 'village', 'district', 'state', 'password'],
      rules
    };
  }

  static discoverLoginRules(discovered, screensDir) {
    discovered.forms['Login'] = {
      fields: ['email', 'password'],
      rules: {
        email: { required: true, format: 'email' },
        password: { required: true }
      }
    };
  }
}

if (require.main === module) {
  RouteAnalyzer.analyzeRoutes();
}

module.exports = RouteAnalyzer;
