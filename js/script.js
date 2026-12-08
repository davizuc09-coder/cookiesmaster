// Vetor principal que guarda os produtos (inicia com dados do localStorage ou itens padrão)
let produtos = JSON.parse(localStorage.getItem("produtosCookie")) || [
    { codigo: "12AS", produto: "Cookie Simples", descricao: "Cookie tradicional com gotas de chocolate", preco: "6.00", foto: "cookiesimples" },
    { codigo: "3B9X", produto: "Cookie Recheado Nutella", descricao: "Cookie recheado com creme de avelã", preco: "9.50", foto: "cookienut" },
    { codigo: "4C7Z", produto: "Água 500ml", descricao: "Garrafa de água mineral sem gás", preco: "4.00", foto: "aguamin" }
];

let codigoEmEdicao = null;

// Monta o caminho da imagem dentro da pasta "imagens"
function caminhoImagem(nomeFoto) {
    const nomeLimpo = (nomeFoto || "").trim();
    if (!nomeLimpo) return "";
    // Evita duplicar .jpg caso o usuário digite algo sem extensão
    const arquivo = nomeLimpo.toLowerCase().endsWith(".jpg") ? nomeLimpo : `${nomeLimpo}.jpg`;
    return `imagens/${arquivo}`;
}

// Salva o vetor atualizado no navegador
function salvarNoLocalStorage() {
    localStorage.setItem("produtosCookie", JSON.stringify(produtos));
}

// Controle de navegação entre telas
function mostrarTela(idTela) {
    document.querySelectorAll(".tela").forEach(tela => tela.classList.remove("ativa"));
    document.getElementById(idTela).classList.add("ativa");
}

function irParaCadastro() {
    gerarCodigoAleatorio();
    document.getElementById("cadProduto").value = "";
    document.getElementById("cadDescricao").value = "";
    document.getElementById("cadPreco").value = "";
    document.getElementById("cadFoto").value = "";
    atualizarPreviewImagem("", "imgPreviewCad");
    mostrarTela("telaCadastro");
}

function irParaLista() {
    atualizarTabela();
    mostrarTela("telaLista");
}

// Gera código único de 4 caracteres alfanuméricos
function gerarCodigoAleatorio() {
    const caracteres = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let codigo = "";
    let existe = true;

    while (existe) {
        codigo = "";
        for (let i = 0; i < 4; i++) {
            codigo += caracteres.charAt(Math.floor(Math.random() * caracteres.length));
        }
        existe = produtos.some(p => p.codigo === codigo);
    }

    document.getElementById("cadCodigo").value = codigo;
}

// Atualiza a pré-visualização da imagem (Cadastro e Edição)
function atualizarPreviewImagem(nomeFoto, idImg) {
    const imgElement = document.getElementById(idImg);
    const src = caminhoImagem(nomeFoto);

    if (src) {
        imgElement.style.display = "block";
        imgElement.src = src;
    } else {
        imgElement.style.display = "none";
        imgElement.src = "";
    }
}

document.getElementById("cadFoto").addEventListener("input", function() {
    if (this.value.length > 10) {
        alert("O nome da imagem deve ter no máximo 10 caracteres!");
        this.value = this.value.substring(0, 10);
    }
    atualizarPreviewImagem(this.value, "imgPreviewCad");
});

document.getElementById("altFoto").addEventListener("input", function() {
    if (this.value.length > 10) {
        alert("O nome da imagem deve ter no máximo 10 caracteres!");
        this.value = this.value.substring(0, 10);
    }
    atualizarPreviewImagem(this.value, "imgPreviewAlt");
});

// Função centralizada de validação (usada no Cadastro e na Edição)
function validarDados(produto, descricao, preco, foto) {
    if (!produto || !descricao || !preco || !foto) {
        alert("Nenhum campo pode estar vazio!");
        return null;
    }

    if (produto.length < 5) {
        alert("O nome do produto deve ter pelo menos 5 caracteres!");
        return null;
    }

    if (foto.length > 10) {
        alert("O nome da imagem deve ter no máximo 10 caracteres!");
        return null;
    }

    const precoNumerico = parseFloat(preco.replace(",", "."));
    if (isNaN(precoNumerico) || precoNumerico <= 0) {
        alert("O preço deve ser um número válido maior que zero!");
        return null;
    }

    return precoNumerico.toFixed(2);
}

// CREATE - Cadastrar novo produto
function cadastrarProduto() {
    const codigo = document.getElementById("cadCodigo").value.trim();
    const produto = document.getElementById("cadProduto").value.trim();
    const descricao = document.getElementById("cadDescricao").value.trim();
    const precoRaw = document.getElementById("cadPreco").value.trim();
    const foto = document.getElementById("cadFoto").value.trim();

    const precoFormatado = validarDados(produto, descricao, precoRaw, foto);
    if (!precoFormatado) return;

    produtos.push({
        codigo,
        produto,
        descricao,
        preco: precoFormatado,
        foto
    });

    salvarNoLocalStorage();
    alert("Produto cadastrado com sucesso!");
    irParaLista();
}

// READ - Listar produtos na tabela
function atualizarTabela() {
    const tbody = document.getElementById("tabelaCorpo");
    tbody.innerHTML = "";

    if (produtos.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:#777;">Nenhum produto cadastrado.</td></tr>`;
        return;
    }

    produtos.forEach((item) => {
        const srcImg = caminhoImagem(item.foto);
        const linha = `
            <tr>
                <td><strong>${item.codigo}</strong></td>
                <td>${item.produto}</td>
                <td>${item.descricao}</td>
                <td>R$ ${item.preco}</td>
                <td>
                    <img src="${srcImg}" alt="${item.produto}" style="width: 48px; height: 48px; object-fit: cover; border-radius: 4px;" onerror="this.style.display='none'">
                </td>
                <td>
                    <div class="acoes-celula">
                        <button class="btn btn-azul btn-sm" onclick="abrirEditar('${item.codigo}')">Editar</button>
                        <button class="btn btn-vermelho btn-sm" onclick="abrirExcluir('${item.codigo}')">Excluir</button>
                    </div>
                </td>
            </tr>
        `;
        tbody.innerHTML += linha;
    });
}

// UPDATE - Abrir tela de alteração
function abrirEditar(codigo) {
    const item = produtos.find(p => p.codigo === codigo);
    if (!item) return;

    codigoEmEdicao = codigo;
    document.getElementById("altCodigoTexto").innerText = item.codigo;
    document.getElementById("altProduto").value = item.produto;
    document.getElementById("altDescricao").value = item.descricao;
    document.getElementById("altPreco").value = item.preco;
    document.getElementById("altFoto").value = item.foto;

    atualizarPreviewImagem(item.foto, "imgPreviewAlt");
    mostrarTela("telaAlterar");
}

// UPDATE - Salvar alterações validadas
function salvarAlteracao() {
    const item = produtos.find(p => p.codigo === codigoEmEdicao);
    if (!item) return;

    const produto = document.getElementById("altProduto").value.trim();
    const descricao = document.getElementById("altDescricao").value.trim();
    const precoRaw = document.getElementById("altPreco").value.trim();
    const foto = document.getElementById("altFoto").value.trim();

    const precoFormatado = validarDados(produto, descricao, precoRaw, foto);
    if (!precoFormatado) return;

    item.produto = produto;
    item.descricao = descricao;
    item.preco = precoFormatado;
    item.foto = foto;

    salvarNoLocalStorage();
    alert("Alterações salvas com sucesso!");
    irParaLista();
}

// DELETE - Abrir confirmação de exclusão
function abrirExcluir(codigo) {
    const item = produtos.find(p => p.codigo === codigo);
    if (!item) return;

    codigoEmEdicao = codigo;
    const divDetalhes = document.getElementById("detalhesExcluir");
    divDetalhes.innerHTML = `
        <p><strong>Código:</strong> ${item.codigo}</p>
        <p><strong>Produto:</strong> ${item.produto}</p>
        <p><strong>Descrição:</strong> ${item.descricao}</p>
        <p><strong>Preço:</strong> R$ ${item.preco}</p>
        <p><strong>Arquivo da Foto:</strong> ${caminhoImagem(item.foto)}</p>
    `;

    mostrarTela("telaExcluir");
}

// DELETE - Confirmar remoção
function confirmarExclusao() {
    const resposta = confirm("Tem certeza absoluta que deseja excluir este produto?");
    if (resposta) {
        produtos = produtos.filter(p => p.codigo !== codigoEmEdicao);
        salvarNoLocalStorage();
        alert("Produto excluído com sucesso!");
    }
    irParaLista();
}

// Inicializa gerando o código ao carregar a página
gerarCodigoAleatorio();