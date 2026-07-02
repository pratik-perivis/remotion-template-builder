const path = require('path');
const fs = require('fs');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const InlineChunkHtmlPlugin = require('inline-chunk-html-plugin');

const entriesDir = path.resolve(__dirname, 'src/entries');
const entryFiles = fs.readdirSync(entriesDir).filter(f => f.endsWith('.tsx'));

const entry = Object.fromEntries(
  entryFiles.map(f => [
    f.replace('.tsx', ''),
    path.resolve(entriesDir, f),
  ])
);

const htmlPlugins = entryFiles.map(f => {
  const name = f.replace('.tsx', '');
  return new HtmlWebpackPlugin({
    template: path.resolve(__dirname, 'templates/template.html'),
    filename: `${name}.html`,
    chunks: [name],
    title: name,
    inject: 'body',
  });
});

module.exports = (env, argv) => {
  const isDev = argv.mode === 'development';

  return {
    mode: isDev ? 'development' : 'production',
    entry,
    output: {
      path: path.resolve(__dirname, 'dist'),
      filename: '[name].[contenthash].js',
      clean: true,
    },
    resolve: {
      extensions: ['.tsx', '.ts', '.js', '.mjs'],
      conditionNames: ['module', 'import', 'require', 'default'],
      mainFields: ['module', 'main'],
    },
    module: {
      rules: [
        {
          test: /\.tsx?$/,
          use: 'ts-loader',
          exclude: /node_modules/,
        },
        {
          test: /\.m?js$/,
          resolve: {
            fullySpecified: false,
          },
        },
        {
          test: /\.(png|jpg|gif|svg|woff2?|eot|ttf)$/,
          type: 'asset/inline',
        },
      ],
    },
    plugins: [
      ...htmlPlugins,
      ...(isDev ? [] : [
        new InlineChunkHtmlPlugin(HtmlWebpackPlugin, [/.*/]),
      ]),
    ],
    devServer: {
      port: 5173,
      hot: true,
      static: { directory: path.resolve(__dirname, 'dist') },
    },
  };
};