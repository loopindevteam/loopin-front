const base = require('./app.json');

module.exports = () => {
  const variant = process.env.APP_VARIANT || 'development';
  const iosUrlScheme = process.env.EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME;
  const variants = {
    development: {
      name: 'Loopin Dev',
      iosBundleIdentifier: 'com.joaquinpozzo.loopin.dev',
      androidPackage: 'com.loopin.app.dev',
      scheme: 'loopin-dev',
    },
    preview: {
      name: 'Loopin Preview',
      iosBundleIdentifier: 'com.loopin.app.preview',
      androidPackage: 'com.loopin.app.preview',
      scheme: 'loopin-preview',
    },
    production: {
      name: 'Loopin',
      iosBundleIdentifier: 'com.loopin.app',
      androidPackage: 'com.loopin.app',
      scheme: 'loopin',
      iosGoogleServicesFile: './GoogleService-Info.plist',
      androidGoogleServicesFile: './google-services.json',
    },
  };
  const selected = variants[variant];

  if (!selected) {
    throw new Error(`APP_VARIANT inválido: ${variant}`);
  }

  const plugins = [
    ...base.expo.plugins,
    './plugins/with-ios-build-fixes',
    '@react-native-community/datetimepicker',
  ];

  if (iosUrlScheme) {
    plugins.push([
      '@react-native-google-signin/google-signin',
      { iosUrlScheme },
    ]);
  }

  return {
    ...base.expo,
    name: selected.name,
    scheme: selected.scheme,
    plugins,
    ios: {
      ...base.expo.ios,
      bundleIdentifier: selected.iosBundleIdentifier,
      ...(selected.iosGoogleServicesFile
        ? { googleServicesFile: selected.iosGoogleServicesFile }
        : {}),
    },
    android: {
      ...base.expo.android,
      package: selected.androidPackage,
      ...(selected.androidGoogleServicesFile
        ? { googleServicesFile: selected.androidGoogleServicesFile }
        : {}),
    },
    extra: {
      ...base.expo.extra,
      appVariant: variant,
    },
  };
};
