// Project oxlint rules, loaded through "jsPlugins" in .oxlintrc.json
const noInlineHandler = {
  meta: {
    messages: {
      moveToHandler:
        "Move this handler into a named `const handleX = () => {}` at the top of the component.",
    },
  },
  create(context) {
    return {
      JSXAttribute(node) {
        const fn = node.value?.expression;
        if (
          /^on[A-Z]/.test(node.name.name) &&
          (fn?.type === "ArrowFunctionExpression" ||
            fn?.type === "FunctionExpression")
        ) {
          context.report({ node: fn, messageId: "moveToHandler" });
        }
      },
    };
  },
};

// a `{ … }` type anywhere in the annotation, also inside `Readonly<…>` or `A & { … }`
const hasTypeLiteral = (type) =>
  type?.type === "TSTypeLiteral" ||
  (type?.types ?? type?.typeArguments?.params ?? []).some(hasTypeLiteral);

const componentName = (fn) =>
  fn.id?.name ??
  (fn.parent.type === "VariableDeclarator" ? fn.parent.id.name : undefined);

const noInlinePropsType = {
  meta: {
    fixable: /** @type {const} */ ("code"),
    messages: {
      namePropsType:
        "Move the props type of `{{name}}` into a named `type Props = { … }` above the component.",
    },
  },
  create(context) {
    const hits = [];
    let components = 0;
    const check = (fn) => {
      const name = componentName(fn);
      if (!/^[A-Z]/.test(name ?? "")) {
        return;
      }
      components++;
      const annotation = fn.params[0]?.typeAnnotation?.typeAnnotation;
      if (hasTypeLiteral(annotation)) {
        hits.push({ fn, name, annotation });
      }
    };
    return {
      FunctionDeclaration: check,
      FunctionExpression: check,
      ArrowFunctionExpression: check,
      "Program:exit"(program) {
        const taken = new Set(
          program.body.flatMap((statement) =>
            statement.type === "ImportDeclaration"
              ? statement.specifiers.map((specifier) => specifier.local.name)
              : [(statement.declaration ?? statement).id?.name],
          ),
        );
        for (const { fn, name, annotation } of hits) {
          // several components in one file each get their own name
          const typeName = components === 1 ? "Props" : `${name}Props`;
          const statement = program.body.find((s) => s.range[1] >= fn.range[1]);
          const start =
            context.sourceCode.getCommentsBefore(statement)[0] ?? statement;
          const text = context.sourceCode.getText(annotation);
          context.report({
            node: annotation,
            messageId: "namePropsType",
            data: { name },
            // generics or a name clash need a human
            fix:
              fn.typeParameters || taken.has(typeName)
                ? null
                : (fixer) => [
                    fixer.insertTextBefore(
                      start,
                      `type ${typeName} = ${text};\n\n`,
                    ),
                    fixer.replaceText(annotation, typeName),
                  ],
          });
        }
      },
    };
  },
};

const plugin = {
  meta: { name: "voisen" },
  rules: {
    "no-inline-handler": noInlineHandler,
    "no-inline-props-type": noInlinePropsType,
  },
};

export default plugin;
