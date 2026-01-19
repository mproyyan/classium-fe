import { defineStore } from 'pinia';
import Keycloak from 'keycloak-js';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    keycloak: null,
    authenticated: false,
    userProfile: null,
    token: null,
    isReady: false,
    initPromise: null
  }),
  
  actions: {
    async initKeycloak() {
      if (this.isReady) return Promise.resolve(this.authenticated);
      if (this.initPromise) return this.initPromise;

      this.initPromise = new Promise((resolve, reject) => {
        try {
          const keycloak = new Keycloak({
            url: 'http://localhost:8080',
            realm: 'classium',
            clientId: 'classium-app'
          });

          keycloak.init({
            onLoad: 'check-sso',
            silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html',
            pkceMethod: 'S256'
          }).then(auth => {
            this.keycloak = keycloak;
            this.authenticated = auth;
            this.isReady = true;
            
            if (auth) {
              this.token = keycloak.token;
              keycloak.loadUserProfile().then(profile => {
                this.userProfile = profile;
                resolve(true);
              });
            } else {
                resolve(false);
            }
          }).catch(err => {
            console.error('Keycloak init failed', err);
            this.isReady = true; // Mark ready even if failed so app doesn't hang
            resolve(false); // Resolve as not authenticated instead of rejecting
          });
        } catch (error) {
            console.error('Keycloak instance creation failed', error);
            this.isReady = true;
            resolve(false);
        }
      });
      
      return this.initPromise;
    },
    
    async login() {
       // ... existing login logic with guard
      if (this.keycloak) {
        await this.keycloak.login({ redirectUri: window.location.origin + '/dashboard' });
      } else {
        // Try init if not ready (edge case)
        await this.initKeycloak();
        if(this.keycloak) await this.keycloak.login({ redirectUri: window.location.origin + '/dashboard' });
      }
    },
    
    async logout() {
      if (this.keycloak) {
        await this.keycloak.logout({ redirectUri: window.location.origin });
        this.authenticated = false;
        this.userProfile = null;
        this.token = null;
      }
    },

    async register() {
         if(this.keycloak) {
             await this.keycloak.register({ redirectUri: window.location.origin + '/dashboard' });
         }
    }
  },
  
  getters: {
    isAuthenticated: (state) => state.authenticated,
    fullName: (state) => state.userProfile ? `${state.userProfile.firstName} ${state.userProfile.lastName}` : 'Guest',
    firstName: (state) => state.userProfile ? state.userProfile.firstName : 'User'
  }
});
