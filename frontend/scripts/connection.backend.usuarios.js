

const API_URL = 'http://localhost:3000/api/usuarios'

export async function registerUser(nome_usuario, email, senha){
    const response = await fetch(`${API_URL}/registrar`,{
        method: 'POST',
        headers: {
            'Content-type':'application/json'
        },
        body: JSON.stringify({
            nome_usuario: nome_usuario,
            email: email,
            senha: senha
        })
    });

    const data = response.json();

    if(!response.ok){
        throw new Error ( data.erro || 'Erro ao cadastrar o usuario');


    }
    return data;

}

export async function loginUser(email, senha) {

    const response = await fetch(`${API_URL}/login`,{
        method: 'POST',

        headers: {'Content-type': 'application/json'
        },

        body: JSON.stringify({
            email: email,
            senha: senha
        })
    });
     const data = await  response.json();

    if(!response.ok){
        throw new Error('Erro ao logar com o usuario');
    }

    return data;
    
}