const fs = require('fs');
const express = require('express');
const passport = require('passport');
const SamlStrategy = require('passport-saml').Strategy;

const app = express();
app.use(express.urlencoded({ extended: false }));
app.use(passport.initialize());

// --- Certificat public Keycloak ---
const idpCert = fs.readFileSync('idp-cert.pem', 'utf-8');

passport.use(new SamlStrategy({
    callbackUrl: 'http://localhost:3000/login/callback',
    entryPoint: 'http://localhost:8080/realms/saml-demo/protocol/saml',
    issuer: 'saml-sp',        // DOIT matcher Client ID Keycloak
    cert: idpCert,            // Certificat Keycloak
    identifierFormat: null,
    validateInResponseTo: false,
    disableRequestedAuthnContext: true
}, (profile, done) => done(null, profile)));

// Routes
app.get('/login', passport.authenticate('saml', { failureRedirect: '/' }));
app.post('/login/callback', passport.authenticate('saml', { failureRedirect: '/' }),
    (req, res) => {
        const name = req.user.email || req.user.preferred_username || 'user';
        res.send(`Authenticated ! Hello ${name}`);
    }
);

app.get('/', (req, res) => res.send('Welcome to SAML SP demo!'));

app.listen(3000, () => console.log('SAML SP running on http://localhost:3000'));
