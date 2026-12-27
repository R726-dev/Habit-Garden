const mongoose=require('mongoose')
const settingsSchema=new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            unique: true
        },
        displayName:{
            type:String,
            default:''
        },
        theme:{
            type:String,
            enum:['light','dark'],
            default:'light'
        },
        animations:{
            type:Boolean,
            default:true,

        },
        weekStartsOn:{
            type:Number,
            enum:[0,1],
            default:1
        }
    },{
        timestamps:true
    }
)
module.exports=mongoose.model('Settings',settingsSchema)