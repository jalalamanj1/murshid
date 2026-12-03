module.exports = {
  appId: 'online.jalalamanj.murshid.setup',
  productName: 'Murshid Setup',
  electronVersion: '37.10.3',
  directories: {
    output: '../release-setup',
    buildResources: 'build',
  },
  files: [
    'index.html',
    'styles.css',
    'renderer.js',
    'main.cjs',
    'preload.cjs',
    'package.json',
    'assets/**/*',
  ],
  extraResources: [{ from: 'engine.exe', to: 'engine.exe' }],
  asar: true,
  compression: 'maximum',
  win: {
    target: [{ target: 'portable', arch: ['x64'] }],
    icon: 'build/icon.ico',
    artifactName: 'Murshid-Setup-2.2.3.exe',
  },
  portable: {
    artifactName: 'Murshid-Setup-2.2.3.exe',
  },
};
