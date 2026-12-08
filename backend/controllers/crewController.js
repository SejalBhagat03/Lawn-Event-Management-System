const Crew = require('../models/crewModel'); 

const getCrew = async (req, res, next) => {
  try {
    const crew = await Crew.find();
    res.status(200).json(crew);
  } catch (error) {
    next(error);
  }
};

const createCrewMember = async (req, res, next) => {
  try {
    const crewMember = await Crew.create(req.body);
    res.status(201).json(crewMember);
  } catch (error) {
    next(error);
  }
};

const updateCrewMember = async (req, res, next) => {
  try {
    const crewMember = await Crew.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json(crewMember);
  } catch (error) {
    next(error);
  }
};

const deleteCrewMember = async (req, res, next) => {
  try {
    await Crew.findByIdAndDelete(req.params.id);
    res.status(200).json({ id: req.params.id, message: 'Crew member removed' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCrew, createCrewMember, updateCrewMember, deleteCrewMember };