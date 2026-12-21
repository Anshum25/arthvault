const sqlEsc = require("../../../exports/SqlEscape");
const queryAsync = require("../../Common/QueryAsync");


const UpdateTaskComplete = async(task_id) =>{
    const query=`UPDATE frontend_user_tasks SET task_status='completed' WHERE task_id=${sqlEsc(task_id)}`;

    try {
        await queryAsync(query);
        return{
            error:false
        }
    } catch (error) {
        console.log(error);
        return{
            error:true
        }
    }
}

module.exports=UpdateTaskComplete;
