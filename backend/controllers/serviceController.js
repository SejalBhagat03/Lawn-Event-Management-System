const Service = require('../models/Service');

// GET /services  - public
exports.getAllServices = async (req, res) => {
  try {
    const services = await Service.find().sort({ createdAt: -1 });
    res.status(200).json(services);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// POST /services
exports.createService = async (req, res) => {
  try {
    const { name, items, price } = req.body;
    
    // If name is missing but items exist, use the first item name as service name
    let finalName = name;
    if (!finalName?.trim() && items && items.length > 0) {
      finalName = items[0].name;
    }

    const serviceData = {
      ...req.body,
      name: finalName || 'Unnamed Service',
      price: price || 'Price on request'
    };

    const service = await Service.create(serviceData);
    res.status(201).json(service);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// PUT /services/:id
exports.updateService = async (req, res) => {
  try {
    const service = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!service) return res.status(404).json({ error: 'Service not found.' });
    res.status(200).json(service);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// DELETE /services/:id
exports.deleteService = async (req, res) => {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) return res.status(404).json({ error: 'Service not found.' });
    res.status(200).json({ message: 'Service deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};