// Modal JS
const openBtn = document.getElementById("add_expense");
const modal = document.querySelector(".modal-overlay");
const closeBtn = document.querySelector(".close-modal-btn");

let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
const addExpenseBtn = document.getElementById('add_expenseBtn');
const formTitle = document.getElementById('form_title')
const dashboard = document.querySelector('.display__dashboard');
const expensesList = document.querySelector('.display__expenses')
let isSearch = false;
let searchCategory = "";
let sortType = 'fcfs';

let currentPage = 1;
const expensePerPage = 10;
let totalPages = Math.ceil(transactions.length/expensePerPage);

function pageInit(){
    const display = localStorage.getItem('display');
    const currDate = new Date();
    const date = document.querySelector('.input__date input');

    updatePieChart(currDate.toISOString().substring(0,7));
    date.setAttribute('max',currDate.toISOString().split('T')[0]);
    currDate.setMonth(currDate.getMonth() - 6);
    date.setAttribute('min',currDate.toISOString().split('T')[0]);
    if(display){
        if(display==='dashboard'){
            expensesList.style.display = 'none';
            dashboard.style.display = 'block';
        } else{
            expensesList.style.display = 'block';
            dashboard.style.display = 'none';
            displayExpenses();
        }
    }

    addMonthsOption();
}
pageInit();

//Modal Functions
function openModal() {
    modal.classList.remove("hide");
}

function closeModal(e, clickedOutside) {
    if (clickedOutside) {
        if (e.target.classList.contains("modal-overlay")){
            modal.classList.add("hide");
            formReset();
        }
    } else {
        modal.classList.add("hide"); 
        formReset();
    }
}

function inputValidation(){
    const des = document.getElementById('des');
    const date = document.getElementById('date');
    const amt = document.getElementById('amt');
    let isValid = true;
    const currDate = new Date();
    const inputDate = new Date(date.value);

    const minDate = new Date();
    minDate.setMonth(currDate.getMonth()-6);

    const desRe = /^[a-zA-Z0-9 !@#.()]+$/;
    if(des.value.trim()!='' && desRe.test(des.value.trim())){
        des.classList.remove('error');
        document.querySelector('.input__des label').innerText= "Description";
        document.querySelector('.input__des label').style.color = '#1B1B1B';
    } else if(!desRe.test(des.value.trim()) && des.value.trim()!=''){
        des.classList.add('error');
        document.querySelector('.input__des label').innerText = "Description Invalid";
        document.querySelector('.input__des label').style.color = 'hsl(354, 84%, 57%)';
        isValid = false;
    } else{
        des.classList.add('error');
        document.querySelector('.input__des label').innerText = "Description Required";
        document.querySelector('.input__des label').style.color = 'hsl(354, 84%, 57%)';
        isValid = false;
    }

    if(amt.value > 1000000){
        amt.classList.add('error');
        document.querySelector('.input__amt label').innerText= "Amount should be less than 100k";
        document.querySelector('.input__amt label').style.color = 'hsl(354, 84%, 57%)';
    } else if(amt.value < 0){
        amt.classList.add('error');
        document.querySelector('.input__amt label').innerText= "Amount should non-negative";
        document.querySelector('.input__amt label').style.color = 'hsl(354, 84%, 57%)';
        isValid = false;
    } else if(amt.value > 0){
        amt.classList.remove('error');
        document.querySelector('.input__amt label').innerText= "Amount";
        document.querySelector('.input__amt label').style.color = '#1B1B1B';
    } else{
        amt.classList.add('error');
        document.querySelector('.input__amt label').innerText= "Amount required";
        document.querySelector('.input__amt label').style.color = 'hsl(354, 84%, 57%)';
        isValid = false;
    }

    if(date.value === ''){
        date.classList.add('error');
        document.querySelector('.input__date label').innerText = "Date Required";
        document.querySelector('.input__date label').style.color = 'hsl(354, 84%, 57%)';
        isValid = false;
    } else if(inputDate<minDate || currDate < inputDate){
        alert('Please enter date within last 6 months');
        date.classList.add('error');
        document.querySelector('.input__date label').innerText = "Date out of Range";
        document.querySelector('.input__date label').style.color = 'hsl(354, 84%, 57%)';
        isValid = false;
    } else{
        date.classList.remove('error');
        document.querySelector('.input__date label').innerText = "Date";
        document.querySelector('.input__date label').style.color = '#1B1B1B';
    }
    
    return isValid;
}

function formReset(){
    const des = document.getElementById('des');
    const category = document.getElementById('category');
    const date = document.getElementById('date');
    const amt = document.getElementById('amt');

    des.value = "";
    category.value = "Fuel";
    date.value = "";
    amt.value = "";

    addExpenseBtn.innerText = "Add Expense";
    addExpenseBtn.setAttribute('onclick','addExpense()');
    formTitle.innerText = "Add Your Expense";

    date.classList.remove('error');
    amt.classList.remove('error');
    des.classList.remove('error');

    document.querySelector('.input__des label').innerText= "Description";
    document.querySelector('.input__des label').style.color = '#1B1B1B';

    document.querySelector('.input__amt label').innerText= "Amount";
    document.querySelector('.input__amt label').style.color = '#1B1B1B';

    document.querySelector('.input__date label').innerText = "Date";
    document.querySelector('.input__date label').style.color = '#1B1B1B';

}

function calculateTotalExpense(){
    const totalExpense = document.getElementById('total_expense');
    transactions = JSON.parse(localStorage.getItem('transactions')) || [];

    let sum = 0;
    transactions.forEach((t)=>{
        sum+=parseFloat(t.amount);
    })

    totalExpense.innerText = `Total Expense: ${sum}`;
}
calculateTotalExpense();

function calculateLastEntries(num){
    if(num>0){
        document.getElementById('last_entries').innerText = `Last ${num} Entries`;
        document.getElementById('no_expense').style.display = 'none'
    } else{
        document.getElementById('last_entries').innerText = "";
        document.getElementById('no_expense').style.display = 'block'
    }
}

function generateID(){
    const currDate = new Date();
    
    id = "" + currDate.getDate()
            + (currDate.getMonth()+1)
            + currDate.getFullYear()
            + currDate.getHours()
            + currDate.getMinutes()
            + currDate.getSeconds();

    
    return parseInt(id);
}

function addExpense(id=null){
    transactions = JSON.parse(localStorage.getItem('transactions')) || [];
    const des = document.getElementById('des');
    const category = document.getElementById('category');
    const date = document.getElementById('date');
    const amt = document.getElementById('amt');

    if(!inputValidation()){
        return;
    }

    if(id){
        const transaction = transactions.find((t)=> t.id === parseInt(id));
        transaction.description = des.value.trim();
        transaction.category = category.value;
        transaction.date = date.value;
        transaction.amount = amt.value;

        localStorage.setItem('transactions',JSON.stringify(transactions));
        formReset();
        displayExpenses();
        closeModal();
    } else{
        const id = generateID();
        const transaction = {
            id : id,
            description: des.value.trim(),
            category: category.value,
            date: date.value.trim(),
            amount: amt.value.trim(),
        }
        
        transactions.push(transaction);
        localStorage.setItem('transactions',JSON.stringify(transactions));
        displayExpenses();
        formReset();
        alert('Expense added succesfully');
    }
    
}

function formatDate(d){
    const [year, month, day] = d.split('-');
    return `${day}-${month}-${year}`;
}

function changePage(page){
    if(page>=1 && page<=totalPages){
        currentPage = page;
        displayExpenses();
    }
}

function updatePagination(){
    const pagination = document.querySelector('.pagination');
    pagination.innerHTML = '';

    const prevBtn = document.createElement('button');
    prevBtn.innerText = 'Previous';
    prevBtn.disabled = currentPage === 1;
    prevBtn.onclick = () => changePage(currentPage-1);
    pagination.appendChild(prevBtn);

    for(let i=1; i<=totalPages; i++){
        const pageButton = document.createElement('button');
        pageButton.innerText = i;
        pageButton.classList.add('page-button');
        pageButton.disabled = currentPage === i;
        pageButton.onclick = () => changePage(i);
        pagination.appendChild(pageButton);
    }

    const nextBtn = document.createElement('button');
    nextBtn.innerText = 'Next';
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.onclick = () => changePage(currentPage+1);
    pagination.appendChild(nextBtn);
}

function displayExpenses(){
    transactions = JSON.parse(localStorage.getItem('transactions')) || [];
    transactions.reverse();

    if(isSearch){
        transactions = transactions.filter((t)=>{
            return t.category === searchCategory ;
        })
    }

    if(sortType === 'date-desc'){
        transactions.sort((a,b)=> new Date(b.date) - new Date(a.date));
    } else if(sortType === 'date-aesc'){
        transactions.sort((a,b)=> new Date(a.date) - new Date(b.date));
    }

    totalPages = Math.ceil(transactions.length/expensePerPage);
    const startIndex = (currentPage-1) * expensePerPage;
    const endIndex = startIndex + expensePerPage;

    const currTransactions = transactions.slice(startIndex,endIndex);

    const expenses = document.querySelector('.expenses');
    expenses.innerHTML = "";
    currTransactions.forEach((t)=>{
        const expense = document.createElement('div');
        expense.setAttribute('class','expenses__expense');
        
        const fDate = formatDate(t.date);
        expense.innerHTML = `
            <div class="expense__date">
                <p>${fDate}</p>
            </div>
            <div class="expense__description">
                <p>${t.description}</p>
            </div>
            <div class="expense__category">
                <p>${t.category}</p>
            </div>
            <div class="expense__amount">
                <p>${t.amount}</p>
            </div>
            <div class="expense_actions">
                <button id="edit_${t.id}" onclick = "edit(${t.id})"><i class="fa-solid fa-file-pen" style="color: #1B1B1B;"></i></button>
                <button id="delete_${t.id}" onclick = "deleteTrans(${t.id})"><i class="fa-solid fa-trash" style="color: #1B1B1B;"></i></button>
            </div>
        `;
        expenses.appendChild(expense);
    })
    updatePagination();
}
displayExpenses();

function edit(id){
    openModal();
    const des = document.getElementById('des');
    const category = document.getElementById('category');
    const date = document.getElementById('date');
    const amt = document.getElementById('amt');
    const transaction = transactions.find((t)=> t.id === parseInt(id));

    des.value = transaction.description;
    category.value = transaction.category;
    amt.value = transaction.amount;
    date.value = transaction.date;
    

    addExpenseBtn.innerText = "Edit Expense";
    formTitle.innerText = "Edit Your Expense";
    addExpenseBtn.setAttribute('onclick',`addExpense(${id})`);
}

function deleteTrans(id){
    let res = confirm('Do you want to delete expense?')
    if(!res) return;

    transactions = JSON.parse(localStorage.getItem('transactions')) || [];
    transactions = transactions.filter((t)=>{
        return t.id != id;
    })
    localStorage.setItem('transactions',JSON.stringify(transactions));
    displayExpenses();
}

//Dashboard charts 
function addMonthsOption(){
    const monthSelect = document.getElementById('month-select');
    const currDate = new Date();

    for(let i=0; i<6;i++){
        const month = new Date();
        month.setMonth(currDate.getMonth()-i);

        const monthOption = document.createElement("option");
        monthOption.value = month.toISOString().substring(0,7);
        monthOption.innerText = month.toLocaleString('default',{month:'long'}) + " " + month.getFullYear();

        monthSelect.appendChild(monthOption);
    }
}

function calculateCategorySum(selctedMonth){
    transactions = JSON.parse(localStorage.getItem('transactions')) || [];

    const categorySum = {
        Fuel: 0,
        Rent: 0,
        Grocery: 0,
        Supplies: 0,
        Bills: 0,
        Other: 0
    };

    transactions.forEach((t)=>{
        const tDate = new Date(t.date);
        const tFormated = tDate.toISOString().substring(0,7);
        if(tFormated === selctedMonth){
            categorySum[t.category]+=parseFloat(t.amount);
        }
    })
    return categorySum;
}

function updatePieChart(selectedMonth){
    const categorySum = calculateCategorySum(selectedMonth);
    const labels = Object.keys(categorySum);
    const data = labels.map(category=>categorySum[category]);

    const backgroundColor = [
        'rgb(255,99,132)',
        'rgb(54,162,235)',
        'rgb(255,205,86)',
        'rgb(75,192,255)',
        'rgb(153,102,255)',
        'rgb(255,159,64)'
    ];

    const pie = document.getElementById('pieChart');
    let chartStatus = Chart.getChart("pieChart");
    if (chartStatus) {
        chartStatus.destroy();
    }
    
    new Chart(pie,{
        type: 'doughnut',
        data:{
            labels: labels,
            datasets: [{
                label: `Expense for ${selectedMonth}`,
                data: data,
                backgroundColor: backgroundColor,
                hoverOffset: 4
            }]
        }
    })
    // console.log(pieChart);
}



const line = document.getElementById('lineChart');
new Chart(line, {
    type: 'line',
    data: {
        labels: ['Jan', 'Feb', 'Mar', 'April', 'May', "Jun", 'Jul'],
        datasets: [{
          label: 'My First Dataset',
          data: [65, 59, 80, 81, 56, 55, 40],
          fill: false,
          borderColor: 'rgb(75, 192, 192)',
          tension: 0.1
        }]
      }
});


//Dashboard top4 expenses
function top4Expenses(){
    transactions = JSON.parse(localStorage.getItem('transactions')) || [];
    transactions = transactions.reverse();
    transactions = transactions.slice(0,4);
    const top4Records = document.querySelector('.top4records');
    top4Records.innerHTML = "";
    transactions.forEach((t)=>{
        let div = document.createElement('div');
        div.setAttribute('class', 'expenses__expense--4')
        const fDate = formatDate(t.date);
        div.innerHTML = `
            <div class="date">
                <p>${fDate}</p>
            </div>
            <div class="description">
                <p>${t.description}</p>
            </div>
            <div class="category">
                <p>${t.category}</p>
            </div>
            <div class="amount">
                <p>${t.amount}</p>
            </div>
        `;

        top4Records.appendChild(div);
    })

    calculateLastEntries(transactions.length);
}
top4Expenses();


//Modal event listner
openBtn.addEventListener("click", openModal);
modal.addEventListener("click", (e) => closeModal(e, true));
closeBtn.addEventListener("click", closeModal);

//Change display event listner
document.querySelector('.option--dashboard').addEventListener('click',(e)=>{
    e.preventDefault();
    expensesList.style.display = 'none';
    dashboard.style.display = 'block';
    localStorage.setItem('display','dashboard');
    updatePieChart(new Date().toISOString().substring(0,7));
    top4Expenses();
    calculateTotalExpense();
})

document.querySelector('.option--expense_list').addEventListener('click',(e)=>{
    e.preventDefault();
    expensesList.style.display = 'block';
    dashboard.style.display = 'none';
    isSearch = false;
    sortType = 'fcfs';
    document.getElementById('sort-options').value = sortType;
    document.getElementById('search_input').value = "";
    localStorage.setItem('display','expenses')
    displayExpenses();
})

//Saerch event Listner
document.getElementById('search_category').addEventListener('click', (e)=>{
    e.preventDefault();
    isSearch = true;
    searchCategory = document.getElementById('search_input').value.trim();
    if(searchCategory ===""){
        alert("Please enter category");
        return;
    }

    displayExpenses();
})

//Dropdown eventlistner
document.getElementById('sort-options').addEventListener('change',function(){
    sortType = this.value;
    console.log(sortType);
    displayExpenses();
})

//Month Selctor dropdown eventlistner
document.getElementById('month-select').addEventListener('change',(e)=>{
    const selectedMonth = e.target.value;
    updatePieChart(selectedMonth);
});