# Contribute to Textstride

Start with [good first issues](https://github.com/Bloodstride-Labs/textstride/labels/good%20first%20issue) or ask in [Discussions](https://github.com/Bloodstride-Labs/textstride/discussions). Share your plan on the issue before editing. Use a topic branch on a fork and link the issue from your pull request.

## Verify a checkout

With Node 22+ run `node tests/check.mjs` and `node tests/motion.cjs`. Preview the demo with `python -m http.server 8000 --bind 127.0.0.1 --directory web`. Check keyboard use, narrow layouts and invalid input. Keep tokens and private payloads out of tests.

Use Blood 0.0.25, Clang 16+ and wasm-ld. On Windows install MSVC Build Tools, the Windows SDK and lld-link, and substitute .dll for .so.

```sh
cd native
blood check
blood lint
blood test
blood build textstride --emit cdylib --opt 3 --emit-header ../textstride.h -o ../textstride.so
blood build textstride --emit cdylib --opt 3 --target wasm32-unknown-unknown -o ../web/textstride.wasm
cd ..

node tests/check.mjs
```

Include a focused regression test and the commands you ran. Keep native algorithms in Blood. The C header records element counts and the pointer aliasing contract. Use the [verification workflow](.github/workflows/verify.yml) for the complete build and smoke tests.

## Pull request requirements

Use the [PR template](.github/pull_request_template.md) and include verification results. All authors except harshitgupta31415 must declare AI use. If assisted, list the model names on a separate `Model:` line, describe their role and explain how you checked the result. Read the [submission rules](AGENTS.md#pull-requests).

Everyone who uses AI to write or edit any part of the code, PR title or PR description must star the target repository before submitting, even for a single line or a small wording change. You should also [follow Bloodstride Labs](https://github.com/Bloodstride-Labs) and [star the organization’s other repositories](https://github.com/Bloodstride-Labs?tab=repositories).
