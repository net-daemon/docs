const doc = (id, label) => ({ type: 'doc', id, label });
const category = (label, icon, items) => ({
  type: 'category',
  label,
  className: `topic-${icon}`,
  items,
});

module.exports = {
  docs: [
    category('Overview', 'book', [
      doc('user/index', 'Documentation'),
      'user/whats_new_v5',
      'user/user_support_policy',
    ]),
    category('Getting started', 'rocket', [
      doc('user/started/get_started', 'Quickstart'),
      doc('user/started/installation', 'Install the runtime'),
      doc('user/started/integration', 'Home Assistant integration'),
      doc('user/started/example', 'Example app'),
      doc('user/started/upgrade_to_v7', 'Upgrade to V7'),
      doc('user/started/development_tools', 'Development tools'),
      doc('user/started/development_source_deploy', 'Deploy from source'),
    ]),
    category('AppModel', 'box', [
      doc('user/app_model/app_model', 'Application model'),
      'user/app_model/app_model_instancing',
      'user/app_model/app_model_advanced_config',
      'user/app_model/app_model_custom_logging',
      'user/app_model/app_model_custom_config',
      'user/app_model/app_model_moving_from_v3',
    ]),
    category('HassModel API', 'nodes', [
      'user/hass_model/hass_model',
      doc('user/hass_model/hass_model_codegen', 'Code generation'),
      'user/hass_model/hass_model_generated_entities',
      'user/hass_model/hass_model_generated_service',
      doc('user/hass_model/hass_model_working_with_entities', 'Working with entities'),
      'user/hass_model/hass_model_subscribe_to_triggers',
      'user/hass_model/hass_model_events',
      'user/hass_model/hass_model_notifications',
      'user/hass_model/hass_model_integration_servicecallback',
      'user/hass_model/hass_model_registry',
      'user/hass_model/hass_model_service_with_returnvalue',
    ]),
    category('Advanced', 'code', [
      'user/advanced/call_ha_api',
      'user/advanced/async_features',
      'user/advanced/dev_workflow3',
      'user/advanced/advanced_client',
      'user/advanced/application_lifecycle',
    ]),
    category('Extensions', 'plug', [
      'user/extensions/extensions_scheduling',
      'user/extensions/extensions_tts',
      'user/extensions/extensions_mqttentitymanager',
    ]),
    category('Tutorials', 'book', [
      'user/tutorials/publish_script',
      'user/tutorials/webhost',
    ]),
    category('Troubleshooting', 'help', [
      'user/troubleshooting/trouble_call_service',
      'user/troubleshooting/unauthorized',
    ]),
    category('Developer', 'code', [
      'developer/developer',
      doc('developer/architecture', 'Architecture'),
      'developer/vscode',
      'developer/vs',
      'developer/unit_test',
    ]),
    category('Community', 'heart', [
      doc('community/sponsor', 'Sponsor NetDaemon'),
    ]),
  ],
};
