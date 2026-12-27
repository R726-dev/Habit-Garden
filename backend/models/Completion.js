const mongoose = require('mongoose')
const completionSchema=new mongoose.Schema(
    {
        userId:{
            type:mongoose.Schema.Types.ObjectId,
            ref:'User',
            required:true
        },
        habitId:{
            type:mongoose.Types.ObjectId,
            ref:'Habit',
            required:true
        },
        habitName:{
            type:String,
            required:true
        },
        category:{
            type:String,
            required:true
        },
        completedAt:{
            type:Date,
            default:Date.now
        }

    },{
        timestamps:true
    }
)
module.exports=mongoose.model('Completion',completionSchema)
