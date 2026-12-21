const TaskManagement = require('express').Router();
const UserAuth = require('../Auth/UserAuth');
const AddNewTasks = require('./controller/AddNewTasks');
const DeleteTask = require('./controller/DeleteTask');
const GetTasks = require('./controller/GetTasks');
const UpdateTaskComplete = require('./controller/UpdateTaskComplete');

/* Get all tasks */
TaskManagement.get('/task', UserAuth, async (req, res) => {
    const { account_code } = req;
    const data = await GetTasks(account_code);
    res.json(data);
})

/* Add new task  */
TaskManagement.post('/task', UserAuth, async (req, res) => {
    const { super_user_code, user_role_type, account_code } = req;
    let user_code = user_role_type === 'BROKER' ? super_user_code : account_code;

    const { task_description, task_due_date } = req.body;

    const result = await AddNewTasks(task_description, task_due_date, user_code);
    res.json(result);
})

/* Delete task */
TaskManagement.delete('/task', UserAuth, async (req, res) => {
    const { task_id } = req.query;

    const result = await DeleteTask(task_id);
    res.json(result);
})

/* Change status of task */
TaskManagement.put('/task', UserAuth, async (req, res) => {
    const { task_id } = req.query;

    const result = await UpdateTaskComplete(task_id);
    res.json(result);
})

exports.TaskManagement = TaskManagement;


