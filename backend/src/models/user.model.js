
import mongoose from "mongoose"; 
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true, minlength: 3   },
    email: { type: String, required: true, unique: true , lowercase: true, trim: true},
    verify: { type: Boolean, default: false },
}, {
    timestamps: true,
})


userSchema.pre('save', async function () {
    if(!this.isModified('password')) return;
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparedPassword = function(userPassword) {
    return bcrypt.compare(userPassword, this.password);
}

const userModel = mongoose.model("User", userSchema);
export default userModel;