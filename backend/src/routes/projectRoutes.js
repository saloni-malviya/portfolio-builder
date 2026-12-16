const express = require('express');
const projectController = require('../controllers/projectController');
const upload = require('../middlewares/upload');
const validate = require('../middlewares/validate');
const {
  projectCreateRules,
  projectUpdateRules,
  mongoIdParamRule,
} = require('../validators/requestValidators');

const router = express.Router();

router.get('/', projectController.getAllProjects);
router.post(
  '/',
  upload.array('images', 10),
  projectCreateRules,
  validate,
  projectController.createProject
);
router.get('/:id', mongoIdParamRule, validate, projectController.getProjectById);
router.put(
  '/:id',
  mongoIdParamRule,
  upload.array('images', 10),
  projectUpdateRules,
  validate,
  projectController.updateProject
);
router.delete('/:id', mongoIdParamRule, validate, projectController.deleteProject);

module.exports = router;
