const Package = require('../models/packageModel');
const { clearCache } = require('../middleware/redisMiddleware');

const getPackages = async (req, res, next) => {
  try {
    const packages = await Package.find();
    res.status(200).json(packages);
  } catch (error) {
    next(error);
  }
};

const getPackageById = async (req, res, next) => {
  try {
    const pkg = await Package.findById(req.params.id);
    if (pkg) {
      res.status(200).json(pkg);
    } else {
      res.status(404);
      throw new Error('Package not found');
    }
  } catch (error) {
    next(error);
  }
};

const createPackage = async (req, res, next) => {
  try {
    if (!req.body.pkgId) {
      req.body.pkgId = 'pkg-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
    }
    const pkg = await Package.create(req.body);
    await clearCache('db:packages');
    res.status(201).json(pkg);
  } catch (error) {
    next(error);
  }
};

const updatePackage = async (req, res, next) => {
  try {
    const updatedPkg = await Package.findByIdAndUpdate(req.params.id, req.body, { new: true });
    await clearCache('db:packages');
    res.status(200).json(updatedPkg);
  } catch (error) {
    next(error);
  }
};

const deletePackage = async (req, res, next) => {
  try {
    const pkg = await Package.findByIdAndDelete(req.params.id);
    await clearCache('db:packages');
    res.status(200).json({ id: req.params.id, message: 'Package removed' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPackages,
  getPackageById,
  createPackage,
  updatePackage,
  deletePackage
};