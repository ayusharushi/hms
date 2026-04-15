const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
};

const validateRequired = (fields, data) => {
    const missing = [];
    fields.forEach(f => {
        if (!data[f] || (typeof data[f] === 'string' && data[f].trim() === '')) {
            missing.push(f);
        }
    });
    return missing;
};

module.exports = { validateEmail, validateRequired };
