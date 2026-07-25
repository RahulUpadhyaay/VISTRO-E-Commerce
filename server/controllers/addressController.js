const Address = require('../models/Address');

// @route   GET /api/addresses
// @desc    Get all saved addresses for logged-in user
exports.getAllAddresses = async (req, res) => {
    try {
        const addresses = await Address.find({ userId: req.user.id });
        res.json(addresses);
    } catch (err) {
        console.error('Fetch addresses error:', err.message);
        res.status(500).json({ msg: 'Internal server error loading addresses.' });
    }
};

// @route   POST /api/addresses
// @desc    Add a new address record
exports.createAddress = async (req, res) => {
    const { street, city, state, zipCode, country, isDefault } = req.body;
    
    // Validation
    if (!street || !city || !state || !zipCode || !country) {
        return res.status(400).json({ msg: 'Please provide street, city, state, zip code, and country.' });
    }
    
    try {
        const defaultVal = isDefault === true || isDefault === 'true';
        
        // If designating as default, reset all other addresses first
        if (defaultVal) {
            await Address.updateMany({ userId: req.user.id }, { isDefault: false });
        }
        
        // Check if this is the first address, if so, make it default automatically
        const existingAddresses = await Address.find({ userId: req.user.id });
        const autoDefault = existingAddresses.length === 0 ? true : defaultVal;
        
        const newAddress = await Address.create({
            userId: req.user.id,
            street,
            city,
            state,
            zipCode,
            country,
            isDefault: autoDefault
        });
        
        res.status(201).json(newAddress);
    } catch (err) {
        console.error('Create address error:', err.message);
        res.status(500).json({ msg: 'Internal server error saving address.' });
    }
};

// @route   PUT /api/addresses/:id
// @desc    Update a saved address
exports.updateAddress = async (req, res) => {
    const { street, city, state, zipCode, country, isDefault } = req.body;
    
    try {
        const address = await Address.findById(req.params.id);
        if (!address) {
            return res.status(404).json({ msg: 'Address record not found.' });
        }
        
        // Verify ownership
        if (address.userId !== req.user.id) {
            return res.status(403).json({ msg: 'Access denied. Ownership validation failed.' });
        }
        
        const defaultVal = isDefault === true || isDefault === 'true';
        
        // If setting as default, reset others
        if (defaultVal && !address.isDefault) {
            await Address.updateMany({ userId: req.user.id }, { isDefault: false });
        }
        
        const updatedAddress = await Address.findByIdAndUpdate(req.params.id, {
            street: street || address.street,
            city: city || address.city,
            state: state || address.state,
            zipCode: zipCode || address.zipCode,
            country: country || address.country,
            isDefault: defaultVal
        });
        
        res.json(updatedAddress);
    } catch (err) {
        console.error('Update address error:', err.message);
        res.status(500).json({ msg: 'Internal server error updating address.' });
    }
};

// @route   DELETE /api/addresses/:id
// @desc    Delete a saved address
exports.deleteAddress = async (req, res) => {
    try {
        const address = await Address.findById(req.params.id);
        if (!address) {
            return res.status(404).json({ msg: 'Address record not found.' });
        }
        
        // Verify ownership
        if (address.userId !== req.user.id) {
            return res.status(403).json({ msg: 'Access denied. Ownership validation failed.' });
        }
        
        const wasDefault = address.isDefault;
        
        await Address.findByIdAndDelete(req.params.id);
        
        // If we deleted the default, set another address as default if any exist
        if (wasDefault) {
            const userAddresses = await Address.find({ userId: req.user.id });
            if (userAddresses.length > 0) {
                await Address.findByIdAndUpdate(userAddresses[0]._id, { isDefault: true });
            }
        }
        
        res.json({ msg: 'Address record deleted successfully.' });
    } catch (err) {
        console.error('Delete address error:', err.message);
        res.status(500).json({ msg: 'Internal server error deleting address.' });
    }
};
