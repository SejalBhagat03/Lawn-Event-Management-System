const Equipment = require('../models/equipmentModel');

const getEquipment = async (req, res, next) => {
  try {
    const equipment = await Equipment.find();
    res.status(200).json(equipment);
  } catch (error) {
    next(error);
  }
};

const createEquipment = async (req, res, next) => {
  try {
    const equipment = await Equipment.create(req.body);
    res.status(201).json(equipment);
  } catch (error) {
    next(error);
  }
};

const updateEquipment = async (req, res, next) => {
  try {
    const equipment = await Equipment.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json(equipment);
  } catch (error) {
    next(error);
  }
};

const deleteEquipment = async (req, res, next) => {
  try {
    await Equipment.findByIdAndDelete(req.params.id);
    res.status(200).json({ id: req.params.id, message: 'Equipment removed' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getEquipment, createEquipment, updateEquipment, deleteEquipment };