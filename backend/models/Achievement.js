const mongoose=require('mongoose')
const achievementSchema=new mongoose.Schema({
    userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
    title:{
        type:String,
        required:true,
        trim:true
    },
    description:{
        type:String,
        required:true
    },
    unlockedAt:{
        type:Date,
        default:Date.now
    }
},{
    timestamps:true
})
// Each uer can unlocked the same achievemant
achievementSchema.index(
    {userId:1,title:1},
    {unique:true}
)
module.exports=mongoose.model('Achievement',achievementSchema)