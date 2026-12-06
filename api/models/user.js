const mongoose = require("mongoose");
const bcrypt = require('bcryptjs');
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true
    },
    rol: {
        type: String,
        required: true
    },
    dob: {
        type: String,
        required: true
    },
    TokenrecuperarCuenta: String,
    TokenVencimiento: Date
})

userSchema.pre('save', async function () {
    if (this.isModified('password')) {
        this.password = await bcrypt.hash(this.password, 10);
    }
});
mongoose.model("User", userSchema);