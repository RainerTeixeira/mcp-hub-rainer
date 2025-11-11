module.exports = {
  '*.{ts,js}': (filenames) => {
    // Excluir arquivos que não devem ser analisados
    const filtered = filenames.filter(
      (f) => !f.includes('criar-repo') && !f.includes('node_modules'),
    );
    if (filtered.length === 0) return [];
    return `eslint --fix ${filtered.join(' ')} && prettier --write ${filtered.join(' ')}`;
  },
  '*.{json,md}': ['prettier --write'],
};

