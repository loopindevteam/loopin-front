const { withPodfile } = require('@expo/config-plugins');

const GOOGLE_MODULAR_PODS = `  # Firebase/Google Swift pods require module maps when linked statically.
  pod 'GoogleUtilities', :modular_headers => true
  pod 'RecaptchaInterop', :modular_headers => true`;

const FMT_XCODE_26_FIX = `    # Xcode 26.4+ rejects fmt 11.0.2 compile-time consteval expressions.
    # Remove after upgrading to a React Native version that ships a compatible fmt.
    fmt_base = File.join(installer.sandbox.root, 'fmt', 'include', 'fmt', 'base.h')
    if File.exist?(fmt_base)
      content = File.read(fmt_base)
      patched = content.gsub(/^#  define FMT_USE_CONSTEVAL 1$/, '#  define FMT_USE_CONSTEVAL 0')
      if patched != content
        File.chmod(0644, fmt_base)
        File.write(fmt_base, patched)
      end
    end`;

function withIosBuildFixes(config) {
  return withPodfile(config, (podfileConfig) => {
    let contents = podfileConfig.modResults.contents;

    if (!contents.includes("pod 'GoogleUtilities', :modular_headers => true")) {
      // App name changes with APP_VARIANT (Loopin / LoopinDev / LoopinPreview).
      contents = contents.replace(
        /target ['"][^'"]+['"] do/,
        (target) => `${target}\n${GOOGLE_MODULAR_PODS}`
      );
    }

    if (!contents.includes('fmt_base = File.join')) {
      contents = contents.replace(
        /post_install do \|installer\|/,
        (postInstall) => `${postInstall}\n${FMT_XCODE_26_FIX}`
      );
    }

    podfileConfig.modResults.contents = contents;
    return podfileConfig;
  });
}

module.exports = withIosBuildFixes;
