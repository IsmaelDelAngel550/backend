/**
 * Registration Service.
 * Business logic for student sign-up.
 * Uses Dependency Injection: repository + storage provider are injected,
 * so this service is decoupled from concrete DB / file-system details.
 */

const bcrypt = require('bcryptjs');
const path = require('path');

// Default dependencies (can be overridden for testing)
const defaultRepo = require('./registration.repository');
const defaultStorage = require('../../shared/providers/storage.provider');

const SALT_ROUNDS = 12;

/**
 * Factory that creates the service with injectable dependencies.
 */
const createRegistrationService = (
  repository = defaultRepo,
  storageProvider = defaultStorage,
) => ({
  /**
   * Register a new student.
   *
   * @param {object} params
   * @param {string} params.firstName
   * @param {string} params.lastName
   * @param {string} params.email
   * @param {string} params.password    – plain-text, will be hashed
  * @param {object|null} params.voucherFile      – multer file object for voucher
  * @param {object|null} params.profilePhotoFile – multer file object for profile photo
   * @returns {Promise<object>} created student row
   */
  async execute({ firstName, lastName, email, password, voucherFile, profilePhotoFile }) {
    // 1. Check duplicate email – allow re-registration if previously rejected
    const existing = await repository.findByEmail(email);
    if (existing) {
      if (existing.status === 'rejected') {
        // Delete the rejected record to allow re-registration
        await repository.deleteByEmail(email);
      } else {
        const err = new Error('El correo electrónico ya está registrado.');
        err.statusCode = 409;
        throw err;
      }
    }

    // 2. Hash password
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // 3. Resolve file URLs
    let voucherUrl = null;
    let profilePhotoUrl = null;
    if (voucherFile) {
      voucherUrl = storageProvider.getVoucherUrl(path.basename(voucherFile.path));
    }
    if (profilePhotoFile) {
      profilePhotoUrl = storageProvider.getProfilePhotoUrl(path.basename(profilePhotoFile.path));
    }

    // 4. Persist in DB – if this fails, clean up the uploaded file
    try {
      const student = await repository.create({
        firstName,
        lastName,
        email,
        passwordHash,
        voucherPath: voucherUrl,
        profilePhotoPath: profilePhotoUrl,
      });
      return student;
    } catch (dbError) {
      // Rollback: remove uploaded files so we don't leave orphans
      if (voucherFile) {
        storageProvider.deleteFile(voucherFile.path);
      }
      if (profilePhotoFile) {
        storageProvider.deleteFile(profilePhotoFile.path);
      }
      throw dbError;
    }
  },
});

// Export a default singleton AND the factory for DI / tests
module.exports = createRegistrationService();
module.exports.createRegistrationService = createRegistrationService;
