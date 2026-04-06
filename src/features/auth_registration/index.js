/**
 * auth_registration feature barrel.
 */
module.exports = {
  registrationRoutes: require('./registration.routes'),
  registrationController: require('./registration.controller'),
  registrationService: require('./registration.service'),
  registrationRepository: require('./registration.repository'),
};
