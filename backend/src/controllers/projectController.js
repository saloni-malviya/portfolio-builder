const catchAsync = require('../utils/catchAsync');
const { sendSuccess } = require('../utils/response');
const projectService = require('../services/projectService');

exports.createProject = catchAsync(async (req, res) => {
  const project = await projectService.createProject(req.body, req.files);
  return sendSuccess(res, project, 'Project added successfully', 201);
});

exports.getAllProjects = catchAsync(async (req, res) => {
  const projects = await projectService.getAllProjects(req.query);
  return sendSuccess(res, projects, 'Projects fetched successfully');
});

exports.getProjectById = catchAsync(async (req, res) => {
  const project = await projectService.getProjectById(req.params.id);
  return sendSuccess(res, project, 'Project fetched successfully');
});

exports.updateProject = catchAsync(async (req, res) => {
  const project = await projectService.updateProject(req.params.id, req.body, req.files);
  return sendSuccess(res, project, 'Project updated successfully');
});

exports.deleteProject = catchAsync(async (req, res) => {
  const result = await projectService.deleteProject(req.params.id);
  return sendSuccess(res, result, 'Project deleted successfully');
});
